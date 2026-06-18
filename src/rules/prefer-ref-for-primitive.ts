/**
 * prefer-ref-for-primitive 规则模块 — 禁止对 reactive 传入基本类型值。
 *
 * 职责边界：
 * - 检测 reactive() 调用且第一个参数为基本类型字面量
 * - 不检测 shallowReactive 等其他 API
 * - 不检测变量参数（无法静态确定类型）
 *
 * 为什么需要此规则：
 * reactive 只能代理对象类型，传入基本类型值（string/number/boolean/null）
 * 会直接返回原值，不会创建响应式代理，导致响应性丢失。
 */

import { createRule, createVitarxContext, isPrimitiveLiteral } from '../utils/index.js'

export default createRule({
  name: 'prefer-ref-for-primitive',
  meta: {
    type: 'problem',
    docs: {
      description: 'reactive 不支持基本类型值，请使用 ref 代替'
    },
    messages: {
      preferRef: 'reactive 不支持基本类型值，请使用 ref 代替'
    },
    schema: []
  },
  create(context) {
    const vitarxContext = createVitarxContext(context)

    return {
      CallExpression(node) {
        if (!vitarxContext.isApiCall(node, 'reactive')) return

        // 无参数时不检测
        if (node.arguments.length === 0) return

        const firstArg = node.arguments[0]
        if (isPrimitiveLiteral(firstArg)) {
          context.report({
            node,
            messageId: 'preferRef'
          })
        }
      }
    }
  }
})
