/**
 * no-reactive-reassign 规则模块 — 禁止对 reactive/shallowReactive 变量整体重新赋值。
 *
 * 职责边界：
 * - 检测对 reactive/shallowReactive 变量的整体赋值（left 为 Identifier）
 * - 不检测属性赋值（left 为 MemberExpression），属性赋值是合法的
 *
 * 为什么需要此规则：
 * reactive 返回的是 Proxy 代理对象，整体重新赋值会让变量指向一个新对象，
 * 原来的代理对象被丢弃，所有依赖该代理的响应式追踪都会失效。
 */

import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'

/** reactive 系列 API 名称 */
const REACTIVE_APIS: readonly string[] = ['reactive', 'shallowReactive']

export default createRule({
  name: 'no-reactive-reassign',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止对 reactive/shallowReactive 变量整体重新赋值，会丢失响应性'
    },
    messages: {
      noReassign: '对 {{api}} 创建的变量整体赋值会丢失响应性，请修改属性或使用 ref'
    },
    schema: []
  },
  create(context) {
    const vitarxContext = createVitarxContext(context)

    return {
      AssignmentExpression(node) {
        // 只检测整体赋值（left 是 Identifier），不检测属性赋值（left 是 MemberExpression）
        if (node.left.type !== AST_NODE_TYPES.Identifier) return

        const apiName = vitarxContext.getVariableApiName(node.left)
        if (apiName && REACTIVE_APIS.includes(apiName)) {
          context.report({
            node,
            messageId: 'noReassign',
            data: { api: apiName }
          })
        }
      }
    }
  }
})
