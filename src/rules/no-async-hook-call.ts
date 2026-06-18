/**
 * no-async-hook-call 规则 — 禁止在 async 函数中调用 vitarx 组合式 Hook。
 *
 * 职责边界：
 * - 仅检测组合式 Hook（useId、useModel、useApp 等）在 async 函数中的调用
 * - 不检测生命周期钩子或 provide/inject（由其他规则负责）
 * - 不关心回调函数本身是否为 async
 */

import type { TSESTree } from '@typescript-eslint/utils'
import {
  createRule,
  createVitarxContext,
  findAsyncApiCall,
  VITARX_COMPOSITION_HOOKS
} from '../utils/index.js'

/**
 * 创建组合式 Hook async 调用检测规则。
 *
 * 组合式 Hook 依赖当前组件实例上下文，只能在组件函数体的同步执行阶段调用，
 * 在 async 函数中调用会无法获取正确的组件实例。
 */
export default createRule<[], 'asyncHookCall'>({
  name: 'no-async-hook-call',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止在 async 函数中调用组合式 Hook'
    },
    messages: {
      asyncHookCall: '{{hook}} 必须在组件函数体的同步执行阶段调用，不能在 async 函数中使用'
    },
    schema: []
  },
  create(context) {
    const vx = createVitarxContext(context)

    return {
      /**
       * 监听所有函数调用表达式，检测是否在 async 函数中调用组合式 Hook。
       * @param node - CallExpression 节点
       */
      CallExpression(node: TSESTree.CallExpression) {
        const hookName = findAsyncApiCall(node, vx, VITARX_COMPOSITION_HOOKS)
        if (hookName !== undefined) {
          context.report({
            node,
            messageId: 'asyncHookCall',
            data: { hook: hookName }
          })
        }
      }
    }
  }
})
