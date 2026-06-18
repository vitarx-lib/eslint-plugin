/**
 * jsx-sort-props 规则模块 — 检测 JSX 属性排序。
 *
 * 职责边界：
 * - 仅检测 JSXAttribute 类型属性（跳过 JSXSpreadAttribute）
 * - 按字母序检查属性排列顺序
 * - 支持忽略大小写、保留属性优先等选项
 *
 * 为什么需要此规则：
 * 属性按字母序排列可以提升代码可读性和可维护性，
 * 便于在大量属性中快速定位特定属性，减少代码审查时的认知负担。
 */

import type { TSESLint, TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** 规则选项接口 */
interface SortPropsOptions {
  noSortAlphabetically?: boolean
  ignoreCase?: boolean
  reservedFirst?: boolean
}

/** 保留属性列表（reservedFirst 时排在最前） */
const RESERVED_PROPS = ['key', 'ref']

/**
 * 从规则选项解析配置，填充默认值。
 *
 * @param options - 规则上下文选项数组
 * @returns 完整的配置对象
 */
function resolveOptions(options: readonly unknown[]): Required<SortPropsOptions> {
  const first = options[0]
  const obj = (first ?? {}) as SortPropsOptions
  return {
    noSortAlphabetically: obj.noSortAlphabetically ?? false,
    ignoreCase: obj.ignoreCase ?? true,
    reservedFirst: obj.reservedFirst ?? false
  }
}

/**
 * 获取 JSX 属性的名称字符串。
 *
 * 支持 JSXIdentifier 和 JSXNamespacedName 两种命名形式。
 *
 * @param attr - JSX 属性节点
 * @returns 属性名称
 */
function getAttributeName(attr: TSESTree.JSXAttribute): string {
  if (attr.name.type === AST_NODE_TYPES.JSXIdentifier) {
    return attr.name.name
  }
  if (attr.name.type === AST_NODE_TYPES.JSXNamespacedName) {
    return `${attr.name.namespace.name}:${attr.name.name.name}`
  }
  return ''
}

/**
 * 判断属性是否为保留属性（key、ref）。
 *
 * @param attr - JSX 属性节点
 * @returns 是否为保留属性
 */
function isReservedAttr(attr: TSESTree.JSXAttribute): boolean {
  return RESERVED_PROPS.includes(getAttributeName(attr))
}

/**
 * 比较两个属性名的字母序。
 *
 * @param a - 第一个属性名
 * @param b - 第二个属性名
 * @param ignoreCase - 是否忽略大小写
 * @returns 比较结果（负数 a<b，0 相等，正数 a>b）
 */
function compareAttrNames(a: string, b: string, ignoreCase: boolean): number {
  if (ignoreCase) {
    return a.toLowerCase().localeCompare(b.toLowerCase())
  }
  // 不忽略大小写时按字符编码排序（大写字母排在小写字母前）
  if (a < b) return -1
  if (a > b) return 1
  return 0
}

/**
 * 查找第一个未按序排列的属性索引。
 *
 * 检查规则：
 * 1. reservedFirst 启用时，保留属性必须出现在非保留属性之前
 * 2. 同类属性（保留/非保留）按字母序排列
 *
 * @param attrs - JSX 属性节点数组
 * @param config - 规则配置
 * @returns 第一个未按序的属性索引，-1 表示已排序
 */
function findFirstUnsortedIndex(
  attrs: TSESTree.JSXAttribute[],
  config: Required<SortPropsOptions>
): number {
  for (let i = 1; i < attrs.length; i++) {
    const prev = attrs[i - 1]
    const curr = attrs[i]
    const prevReserved = config.reservedFirst && isReservedAttr(prev)
    const currReserved = config.reservedFirst && isReservedAttr(curr)

    // 保留属性必须出现在非保留属性之前
    if (!prevReserved && currReserved) {
      return i
    }
    // 保留属性到非保留属性的过渡是允许的
    if (prevReserved && !currReserved) {
      continue
    }
    // 同类属性按字母序比较
    if (compareAttrNames(getAttributeName(prev), getAttributeName(curr), config.ignoreCase) > 0) {
      return i
    }
  }
  return -1
}

/**
 * 应用属性排序修复。
 *
 * 策略：保留属性间的分隔符（空格/换行）不变，仅交换属性文本顺序。
 *
 * 注意：当原属性列表中存在 JSXSpreadAttribute 时，排序会改变属性与 spread
 * 的相对位置，进而改变运行时覆盖语义，此时不提供修复（返回 null）。
 *
 * @param attrs - JSX 属性节点数组
 * @param fixer - ESLint fixer 对象
 * @param sourceText - 源码文本
 * @param config - 规则配置
 * @returns 修复操作，含 spread 时返回 null
 */
function applySortFix(
  attrs: TSESTree.JSXAttribute[],
  fixer: TSESLint.RuleFixer,
  sourceText: string,
  config: Required<SortPropsOptions>
): TSESLint.RuleFix | null {
  // 含 spread 属性时排序会改变运行时覆盖语义，不提供 fix
  // 需要通过父节点检查原属性列表是否包含 JSXSpreadAttribute
  const parent = attrs[0].parent
  if (
    parent !== undefined &&
    parent.type === AST_NODE_TYPES.JSXOpeningElement &&
    parent.attributes.some((attr) => attr.type === AST_NODE_TYPES.JSXSpreadAttribute)
  ) {
    return null
  }

  // 收集每个属性的文本和名称信息
  const attrItems = attrs.map((attr) => ({
    text: sourceText.slice(attr.range[0], attr.range[1]),
    name: getAttributeName(attr),
    isReserved: isReservedAttr(attr)
  }))

  // 收集属性之间的分隔符（保留原位置）
  const separators: string[] = []
  for (let i = 1; i < attrs.length; i++) {
    separators.push(sourceText.slice(attrs[i - 1].range[1], attrs[i].range[0]))
  }

  // 按配置排序
  const sorted = [...attrItems]
  if (config.reservedFirst) {
    // 保留属性在前，非保留属性在后，各自排序
    const reserved = sorted.filter((a) => a.isReserved)
    const normal = sorted.filter((a) => !a.isReserved)
    reserved.sort((a, b) => compareAttrNames(a.name, b.name, config.ignoreCase))
    normal.sort((a, b) => compareAttrNames(a.name, b.name, config.ignoreCase))
    sorted.length = 0
    sorted.push(...reserved, ...normal)
  } else {
    sorted.sort((a, b) => compareAttrNames(a.name, b.name, config.ignoreCase))
  }

  // 用原分隔符重新拼接排序后的属性文本
  let result = sorted[0].text
  for (let i = 0; i < separators.length; i++) {
    result += separators[i] + sorted[i + 1].text
  }

  return fixer.replaceTextRange([attrs[0].range[0], attrs[attrs.length - 1].range[1]], result)
}

export default createRule({
  name: 'jsx-sort-props',
  meta: {
    type: 'suggestion',
    docs: {
      description: 'JSX 属性应按字母序排列'
    },
    messages: {
      sortProps: '属性应按字母序排列'
    },
    fixable: 'code',
    schema: [
      {
        type: 'object',
        properties: {
          noSortAlphabetically: { type: 'boolean', default: false },
          ignoreCase: { type: 'boolean', default: true },
          reservedFirst: { type: 'boolean', default: false }
        },
        additionalProperties: false
      }
    ]
  },
  create(context) {
    const config = resolveOptions(context.options)

    return {
      /**
       * 监听 JSX 开始标签节点，检查属性排序。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        // 禁用字母序排序时跳过
        if (config.noSortAlphabetically) return

        // 仅检查 JSXAttribute，跳过 JSXSpreadAttribute
        const attrs = node.attributes.filter(
          (attr): attr is TSESTree.JSXAttribute => attr.type === AST_NODE_TYPES.JSXAttribute
        )
        if (attrs.length < 2) return

        const unsortedIndex = findFirstUnsortedIndex(attrs, config)
        if (unsortedIndex === -1) return

        context.report({
          node: attrs[unsortedIndex],
          messageId: 'sortProps',
          fix(fixer) {
            return applySortFix(attrs, fixer, context.sourceCode.text, config)
          }
        })
      }
    }
  }
})
