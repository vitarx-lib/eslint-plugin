/**
 * no-reactive-destructure 规则模块 — 禁止解构 reactive/shallowReactive 对象。
 *
 * 职责边界：
 * - 检测解构 reactive/shallowReactive 对象（直接调用或变量引用）的声明
 * - 不检测 toRefs/ref 等其他 API 的解构
 *
 * 为什么需要此规则：
 * reactive 对象解构后得到的是普通值，会丢失响应性追踪。
 * 正确做法是使用 toRefs() 将属性转换为 ref，保持响应性。
 */

import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'

/** reactive 系列 API 名称 */
const REACTIVE_APIS: readonly string[] = ['reactive', 'shallowReactive']

export default createRule({
  name: 'no-reactive-destructure',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止解构 reactive/shallowReactive 对象，解构会丢失响应性'
    },
    messages: {
      noDestructure: '解构 {{api}} 创建的对象会丢失响应性，请使用 toRefs() 保持响应性'
    },
    schema: []
  },
  create(context) {
    const vitarxContext = createVitarxContext(context)

    return {
      VariableDeclarator(node) {
        // 只关注解构声明（id 为 ObjectPattern）
        if (node.id.type !== AST_NODE_TYPES.ObjectPattern) return
        if (!node.init) return

        const init = node.init

        // 情况1：解构变量引用 — const { name } = state
        if (init.type === AST_NODE_TYPES.Identifier) {
          const apiName = vitarxContext.getVariableApiName(init)
          if (apiName && REACTIVE_APIS.includes(apiName)) {
            context.report({
              node,
              messageId: 'noDestructure',
              data: { api: apiName }
            })
          }
          return
        }

        // 情况2：直接调用解构 — const { name } = reactive({})
        if (init.type === AST_NODE_TYPES.CallExpression) {
          for (const api of REACTIVE_APIS) {
            if (vitarxContext.isApiCall(init, api)) {
              context.report({
                node,
                messageId: 'noDestructure',
                data: { api }
              })
              return
            }
          }
        }
      }
    }
  }
})
