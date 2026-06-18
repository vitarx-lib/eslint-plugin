/**
 * Vitarx API 识别模块 — 提供 vitarx 框架 API 的静态分析能力。
 *
 * 职责边界：
 * - 识别从 vitarx 包导入的 API（支持命名导入和命名空间导入）
 * - 通过 scope 分析追踪变量声明来源
 * - 判断 CallExpression 是否调用了指定的 vitarx API
 * - 判断标识符是否为特定 vitarx API 创建的变量
 *
 * 不包含：
 * - 具体规则逻辑
 * - AST 通用操作（见 ast-helpers.ts）
 */

import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'
import type { RuleContext, SourceCode } from '@typescript-eslint/utils/ts-eslint'
import { Scope } from '@typescript-eslint/utils/ts-eslint'

/** vitarx 主包名 */
const VITARX_MAIN = 'vitarx'
/** vitarx 子包前缀 */
const VITARX_SCOPE = '@vitarx/'

/** 生命周期钩子 API 名称集合 */
export const VITARX_LIFECYCLE_HOOKS = [
  'onInit',
  'onBeforeMount',
  'onShow',
  'onMounted',
  'onHide',
  'onDispose',
  'onError',
  'onViewSwitch'
] as const

/** 组合式 Hook API 名称集合 */
export const VITARX_COMPOSITION_HOOKS = [
  'useId',
  'useModel',
  'useRef',
  'useApp',
  'useInstance',
  'useView',
  'useChildren',
  'useFastChild',
  'useSuspense'
] as const

/** 创建 ref 的 API 名称集合 */
export const VITARX_REF_APIS = ['ref', 'shallowRef', 'computed'] as const

/** 创建 reactive 对象的 API 名称集合 */
export const VITARX_REACTIVE_APIS = ['reactive', 'shallowReactive'] as const

/** 创建只读代理的 API 名称集合 */
export const VITARX_READONLY_APIS = ['readonly', 'shallowReadonly'] as const

/**
 * 判断 import 来源是否为 vitarx 包。
 * @param source - import 路径字符串
 * @returns 是否为 vitarx 包
 */
function isVitarxSource(source: string): boolean {
  return source === VITARX_MAIN || source.startsWith(VITARX_SCOPE)
}

/** vitarx 导入信息 */
interface ImportInfo {
  /** 命名导入：localName → 原始导出名（含 'default'） */
  named: Map<string, string>
  /** 命名空间导入：localName → 包来源路径 */
  namespace: Map<string, string>
}

/**
 * 从 SourceCode 中收集所有 vitarx 导入信息。
 *
 * 遍历顶层 ImportDeclaration 节点，提取命名导入和命名空间导入。
 *
 * @param sourceCode - ESLint SourceCode 对象
 * @returns 导入信息
 */
function collectVitarxImports(sourceCode: SourceCode): ImportInfo {
  const info: ImportInfo = {
    named: new Map(),
    namespace: new Map()
  }

  for (const node of sourceCode.ast.body) {
    if (node.type !== AST_NODE_TYPES.ImportDeclaration) continue
    if (typeof node.source.value !== 'string') continue
    if (!isVitarxSource(node.source.value)) continue

    for (const spec of node.specifiers) {
      switch (spec.type) {
        case AST_NODE_TYPES.ImportDefaultSpecifier:
          info.named.set(spec.local.name, 'default')
          break
        case AST_NODE_TYPES.ImportSpecifier: {
          const importedName =
            spec.imported.type === AST_NODE_TYPES.Identifier
              ? spec.imported.name
              : spec.imported.value
          info.named.set(spec.local.name, importedName)
          break
        }
        case AST_NODE_TYPES.ImportNamespaceSpecifier:
          info.namespace.set(spec.local.name, node.source.value)
          break
      }
    }
  }

  return info
}

/**
 * 从 CallExpression 中提取 vitarx API 名称。
 *
 * @param call - CallExpression 节点
 * @param info - 导入信息
 * @returns API 原始名称，非 vitarx API 则返回 undefined
 */
function getApiNameFromCall(call: TSESTree.CallExpression, info: ImportInfo): string | undefined {
  // 直接调用：import { ref } from 'vitarx' → ref()
  if (call.callee.type === AST_NODE_TYPES.Identifier) {
    return info.named.get(call.callee.name)
  }

  // 命名空间调用：import * as vx from 'vitarx' → vx.ref()
  if (
    call.callee.type === AST_NODE_TYPES.MemberExpression &&
    !call.callee.computed &&
    call.callee.object.type === AST_NODE_TYPES.Identifier &&
    call.callee.property.type === AST_NODE_TYPES.Identifier
  ) {
    if (info.namespace.has(call.callee.object.name)) {
      return call.callee.property.name
    }
  }

  return undefined
}

/**
 * Vitarx 上下文 — 封装 vitarx API 识别能力。
 *
 * 每个文件创建一次，在规则的 create 函数中通过 createVitarxContext 构建。
 */
export interface VitarxContext {
  /**
   * 获取 CallExpression 对应的 vitarx API 原始名称。
   *
   * 仅解析 callee 一次，复用导入映射表判断是否为 vitarx API 调用。
   * 相比多次调用 isApiCall 逐一比对，可避免重复解析 callee 的性能开销。
   *
   * @param node - CallExpression 节点
   * @returns API 原始名称，非 vitarx API 调用返回 undefined
   */
  getCallApiName(node: TSESTree.CallExpression): string | undefined

  /**
   * 检查 CallExpression 是否调用了指定的 vitarx API。
   * @param node - CallExpression 节点
   * @param apiName - API 原始名称（如 'ref'、'reactive'）
   * @returns 是否为指定 API 的调用
   */
  isApiCall(node: TSESTree.CallExpression, apiName: string): boolean

  /**
   * 获取标识符对应的变量声明所使用的 vitarx API 名称。
   *
   * 通过 ESLint scope 分析向上查找变量声明，判断其初始化表达式
   * 是否调用了 vitarx API。支持直接调用和解构两种形式：
   * - `const x = reactive({})` → 返回 'reactive'
   * - `const { name } = toRefs(state)` → 返回 'toRefs'
   *
   * 注意：此方法仅检查变量声明，不追踪 let 变量的重赋值。
   * 对 `let s = reactive({}); s = {}` 后的 s，仍会返回 'reactive'。
   * 这是静态分析的已知限制。
   *
   * @param identifier - 标识符节点
   * @returns API 名称，非 vitarx API 创建的变量返回 undefined
   */
  getVariableApiName(identifier: TSESTree.Identifier): string | undefined

  /**
   * 判断标识符是否为 ref 类型变量。
   *
   * ref 类型变量包括由 ref()、shallowRef()、computed() 创建的变量，
   * 以及从 toRefs() 解构得到的变量。
   *
   * @param identifier - 标识符节点
   * @returns 是否为 ref 变量
   */
  isRefVariable(identifier: TSESTree.Identifier): boolean

  /**
   * 判断标识符是否由指定的 vitarx API 创建。
   *
   * @param identifier - 标识符节点
   * @param apiNames - 一个或多个 API 名称
   * @returns 是否由指定 API 创建
   */
  isVariableFromApi(identifier: TSESTree.Identifier, ...apiNames: string[]): boolean

  /**
   * 获取从 vitarx 导入的名称的原始 API 名称。
   *
   * 仅检查 import 映射表，不涉及 scope 分析。
   * 用于判断 JSX 组件名等非变量引用场景。
   *
   * @param name - 本地名称
   * @returns 原始 API 名称，未从 vitarx 导入则返回 undefined
   */
  getImportedApiName(name: string): string | undefined

  /**
   * 判断给定名称是否为 vitarx 的命名空间导入别名。
   *
   * 用于识别 `import * as vx from 'vitarx'` 形式中的别名 `vx`，
   * 以支持 JSX 命名空间成员表达式（如 `<vx.For>`）等场景。
   *
   * @param name - 待检查的本地名称
   * @returns 是否为 vitarx 命名空间导入别名
   */
  isVitarxNamespace(name: string): boolean
}

/**
 * 创建 Vitarx 上下文。
 *
 * 在规则 create 函数中调用，构建当前文件的 vitarx API 识别上下文。
 *
 * @param context - ESLint RuleContext
 * @returns Vitarx 上下文对象
 */
export function createVitarxContext(
  context: RuleContext<string, readonly unknown[]>
): VitarxContext {
  const sourceCode = context.sourceCode
  const importInfo = collectVitarxImports(sourceCode)

  /**
   * 通过 scope 链向上查找变量定义。
   * @param identifier - 标识符节点
   * @returns 变量定义，未找到返回 null
   */
  function findVariableDef(identifier: TSESTree.Identifier): Scope.Variable | null {
    let current: Scope.Scope | null = sourceCode.getScope(identifier)
    while (current !== null) {
      const variable = current.set.get(identifier.name)
      if (variable) {
        return variable
      }
      current = current.upper
    }
    return null
  }

  function isApiCall(node: TSESTree.CallExpression, apiName: string): boolean {
    return getApiNameFromCall(node, importInfo) === apiName
  }

  /**
   * 获取 CallExpression 对应的 vitarx API 原始名称。
   * 复用 getApiNameFromCall，仅解析一次 callee。
   */
  function getCallApiName(node: TSESTree.CallExpression): string | undefined {
    return getApiNameFromCall(node, importInfo)
  }

  /**
   * 判断名称是否为 vitarx 命名空间导入别名。
   * 直接查询命名空间导入映射表。
   */
  function isVitarxNamespace(name: string): boolean {
    return importInfo.namespace.has(name)
  }

  function getVariableApiName(identifier: TSESTree.Identifier): string | undefined {
    const variable = findVariableDef(identifier)
    if (!variable) return undefined

    const def = variable.defs[0]
    if (!def || def.type !== Scope.DefinitionType.Variable) return undefined

    const decl = def.node
    // 变量声明的初始化表达式必须是函数调用
    if (!decl.init || decl.init.type !== AST_NODE_TYPES.CallExpression) return undefined

    return getApiNameFromCall(decl.init, importInfo)
  }

  function isRefVariable(identifier: TSESTree.Identifier): boolean {
    const apiName = getVariableApiName(identifier)
    if (apiName === undefined) return false
    return (
      apiName === 'ref' ||
      apiName === 'shallowRef' ||
      apiName === 'computed' ||
      apiName === 'toRefs'
    )
  }

  function isVariableFromApi(identifier: TSESTree.Identifier, ...apiNames: string[]): boolean {
    const apiName = getVariableApiName(identifier)
    if (apiName === undefined) return false
    return apiNames.includes(apiName)
  }

  function getImportedApiName(name: string): string | undefined {
    return importInfo.named.get(name)
  }

  return {
    getCallApiName,
    isApiCall,
    getVariableApiName,
    isRefVariable,
    isVariableFromApi,
    getImportedApiName,
    isVitarxNamespace
  }
}
