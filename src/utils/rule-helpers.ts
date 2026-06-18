/**
 * 规则辅助函数模块 — 提供多个规则共享的检测逻辑。
 *
 * 职责边界：
 * - 封装跨规则复用的 vitarx API 调用检测逻辑
 * - 依赖 ast-helpers 与 vitarx-api，不包含具体规则定义
 * - 所有函数均为纯函数，无副作用
 */

import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'
import { isFunctionNode, isInAsyncFunction } from './ast-helpers.js'
import type { VitarxContext } from './vitarx-api.js'

/**
 * 检查 CallExpression 是否在 async 函数中调用了指定的 vitarx API。
 *
 * 先通过 vx.getCallApiName 一次性解析出节点对应的 vitarx API 名称，
 * 再用 Set.has 在 O(1) 时间内判断是否在目标 API 集合中，
 * 避免 isApiCall 内部对每个候选 API 重复解析 callee 的性能开销。
 *
 * 若节点同时满足：
 * 1. 是某个指定 vitarx API 的调用
 * 2. 位于 async 函数作用域内
 * 则返回该 API 名称；否则返回 undefined。
 *
 * @param node - CallExpression 节点
 * @param vx - Vitarx 上下文
 * @param apiNames - 待检测的 API 名称集合
 * @returns 命中的 API 名称，未命中返回 undefined
 */
export function findAsyncApiCall(
  node: TSESTree.CallExpression,
  vx: VitarxContext,
  apiNames: readonly string[]
): string | undefined {
  // 一次性解析 callee 获取 API 名称，避免循环内重复解析
  const apiName = vx.getCallApiName(node)
  if (apiName === undefined) return undefined
  // 使用 Set 进行 O(1) 查找，避免线性遍历
  const apiNameSet = new Set(apiNames)
  if (!apiNameSet.has(apiName)) return undefined
  if (!isInAsyncFunction(node)) return undefined
  return apiName
}

/**
 * 获取对象属性键名。
 *
 * 支持 Identifier（`{ get: ... }`）和 Literal（`{ "get": ... }`）两种键形式，
 * 用于识别对象形式回调中的 getter/setter 属性。
 *
 * @param property - Property 节点
 * @returns 属性键名，无法识别返回 undefined
 */
function getPropertyKeyName(property: TSESTree.Property): string | undefined {
  const key = property.key
  if (key.type === AST_NODE_TYPES.Identifier) return key.name
  if (key.type === AST_NODE_TYPES.Literal) {
    return typeof key.value === 'string' ? key.value : undefined
  }
  return undefined
}

/**
 * 判断节点是否在指定 CallExpression 回调函数的直接作用域中。
 *
 * "直接作用域"指回调函数本身的函数体，不包括嵌套函数。
 * 例如：
 *   builder((props) => {
 *     defineExpose()        // ← 在直接作用域中（报错）
 *     const handler = () => {
 *       defineExpose()      // ← 不在直接作用域中（在嵌套函数内，不报错）
 *     }
 *   })
 *
 * 支持两种回调形式：
 * 1. 函数直接作为参数：computed(() => {...})
 * 2. 函数作为对象属性的值：computed({ get: () => {...} })
 *
 * 实现原理：从当前节点向上遍历父节点链，统计经过的函数边界数量。
 * 当遇到一个函数，其父节点是目标 CallExpression 时：
 * - 若函数深度为 1，说明当前节点在该回调的直接函数体中
 * - 若函数深度 > 1，说明当前节点在嵌套函数中
 *
 * 对于对象形式（如 computed({ get: () => {...}, set: (v) => {...} })），
 * 函数的父节点是 Property，Property 的父节点是 ObjectExpression，
 * ObjectExpression 的父节点是目标 CallExpression。
 * 此时仅 getter（key 为 "get"）中的副作用需要报告，setter（key 为 "set"）
 * 中修改状态是其合法职责，不报告。
 *
 * @param node - 起始 AST 节点
 * @param isTargetCall - 判断 CallExpression 是否为目标调用的谓词函数
 * @returns 是否在目标回调的直接作用域中
 */
export function isInCallbackDirectScope(
  node: TSESTree.Node,
  isTargetCall: (call: TSESTree.CallExpression) => boolean
): boolean {
  // 运行时 parent 可能为 null（根节点）或 undefined，使用宽松比较同时排除两者
  let current: TSESTree.Node | null | undefined = node.parent
  // 记录向上遍历时经过的函数边界数量
  let functionDepth = 0

  while (current != null) {
    if (isFunctionNode(current)) {
      functionDepth++
      // 检查当前函数是否为目标 CallExpression 的回调参数
      const parent = current.parent
      if (parent != null) {
        // 情况 1: 函数直接作为 CallExpression 的参数（如 computed(() => {...})）
        if (parent.type === AST_NODE_TYPES.CallExpression && isTargetCall(parent)) {
          // 深度为 1 表示是直接回调，深度 > 1 表示在嵌套函数中
          return functionDepth === 1
        }
        // 情况 2: 函数作为对象属性的值，对象作为 CallExpression 的参数
        // 如 computed({ get: () => {...}, set: (v) => {...} })
        if (
          parent.type === AST_NODE_TYPES.Property &&
          parent.parent != null &&
          parent.parent.type === AST_NODE_TYPES.ObjectExpression &&
          parent.parent.parent != null &&
          parent.parent.parent.type === AST_NODE_TYPES.CallExpression &&
          isTargetCall(parent.parent.parent)
        ) {
          // 对象形式回调（如 computed 的 { get, set }）：
          // 仅 getter（key 为 "get"）中的副作用需要报告；
          // setter（key 为 "set"）中修改状态是其合法职责，不应报告。
          // 由于节点位于 set 函数内时，相对任何外层目标回调均处于嵌套函数
          // （深度 > 1），此处直接返回 false 是安全的。
          if (getPropertyKeyName(parent) !== 'get') {
            return false
          }
          return functionDepth === 1
        }
      }
    }
    current = current.parent
  }
  return false
}
