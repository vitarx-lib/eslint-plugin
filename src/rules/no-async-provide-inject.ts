/**
 * no-async-provide-inject 规则 — 禁止在 async 函数中调用 provide 或 inject。
 *
 * 职责边界：
 * - 仅检测 provide / inject 在 async 函数中的调用
 * - 不检测生命周期钩子或组合式 Hook（由其他规则负责）
 * - 不关心回调函数本身是否为 async
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { createRule, createVitarxContext, findAsyncApiCall } from '../utils/index.js'

/** provide / inject API 名称集合 */
const PROVIDE_INJECT_APIS = ['provide', 'inject'] as const

/**
 * 创建 provide/inject async 调用检测规则。
 *
 * provide/inject 必须在组件函数体的同步执行阶段调用，
 * 在 async 函数中调用会无法正确注册或获取依赖注入的值。
 */
export default createRule<[], 'asyncProvideInject'>({
  name: 'no-async-provide-inject',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止在 async 函数中调用 provide 或 inject'
    },
    messages: {
      asyncProvideInject: '{{api}} 必须在组件函数体的同步执行阶段调用，不能在 async 函数中使用'
    },
    schema: []
  },
  create(context) {
    const vx = createVitarxContext(context)

    return {
      /**
       * 监听所有函数调用表达式，检测是否在 async 函数中调用 provide/inject。
       * @param node - CallExpression 节点
       */
      CallExpression(node: TSESTree.CallExpression) {
        const apiName = findAsyncApiCall(node, vx, PROVIDE_INJECT_APIS)
        if (apiName !== undefined) {
          context.report({
            node,
            messageId: 'asyncProvideInject',
            data: { api: apiName }
          })
        }
      }
    }
  }
})
