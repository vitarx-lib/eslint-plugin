/**
 * no-watch-effect-async-callback 规则模块
 *
 * 职责边界：
 * - 检测 watchEffect / watchPostEffect / watchSyncEffect 的回调函数是否为 async 函数
 * - async 回调会导致 onCleanup 注册的清理函数无法正确执行
 *   （async 函数返回 Promise 而非 undefined，破坏了 effect 的同步清理机制）
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'

/** 受检测的 watch effect API 名称集合 */
const WATCH_EFFECT_APIS = ['watchEffect', 'watchPostEffect', 'watchSyncEffect'] as const

/**
 * 判断节点是否为 async 函数（箭头函数或函数表达式）。
 *
 * @param node - AST 节点
 * @returns 是否为 async 函数
 */
function isAsyncFunction(
  node: TSESTree.Node
): node is TSESTree.ArrowFunctionExpression | TSESTree.FunctionExpression {
  return (
    (node.type === AST_NODE_TYPES.ArrowFunctionExpression ||
      node.type === AST_NODE_TYPES.FunctionExpression) &&
    node.async
  )
}

export default createRule({
  name: 'no-watch-effect-async-callback',
  meta: {
    type: 'suggestion',
    docs: {
      description:
        '禁止 watchEffect / watchPostEffect / watchSyncEffect 使用 async 回调函数，以避免 onCleanup 清理函数无法正确注册'
    },
    messages: {
      asyncCallback: '{{api}} 的回调函数不应是 async 函数，这会导致 onCleanup 清理函数无法正确注册'
    },
    schema: []
  },
  create(context) {
    const vitarx = createVitarxContext(context)

    return {
      CallExpression(node) {
        // 匹配当前调用是否为任一 watch effect API
        const matchedApi = WATCH_EFFECT_APIS.find((api) => vitarx.isApiCall(node, api))
        if (matchedApi === undefined) return

        // 第一个参数为回调函数
        const callback = node.arguments[0]
        if (callback === undefined) return

        // 仅当回调为 async 函数时报告
        if (isAsyncFunction(callback)) {
          context.report({
            node: callback,
            messageId: 'asyncCallback',
            data: { api: matchedApi }
          })
        }
      }
    }
  }
})
