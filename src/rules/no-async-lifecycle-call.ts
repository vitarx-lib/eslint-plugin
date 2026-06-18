/**
 * no-async-lifecycle-call 规则 — 禁止在 async 函数中调用 vitarx 生命周期钩子。
 *
 * 职责边界：
 * - 仅检测生命周期钩子（onInit、onMounted 等）在 async 函数中的调用
 * - 不检测组合式 Hook 或 provide/inject（由其他规则负责）
 * - 不关心回调函数本身是否为 async（如 onMounted(async () => {}) 是合法的）
 */

import type { TSESTree } from '@typescript-eslint/utils'
import {
  createRule,
  createVitarxContext,
  findAsyncApiCall,
  VITARX_LIFECYCLE_HOOKS
} from '../utils/index.js'

/**
 * 创建生命周期钩子 async 调用检测规则。
 *
 * 生命周期钩子必须在组件函数体的同步执行阶段调用，
 * 在 async 函数中调用会导致钩子无法正确注册到当前组件实例。
 */
export default createRule<[], 'asyncLifecycleCall'>({
  name: 'no-async-lifecycle-call',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止在 async 函数中调用生命周期钩子'
    },
    messages: {
      asyncLifecycleCall: '{{hook}} 必须在组件函数体的同步执行阶段调用，不能在 async 函数中使用'
    },
    schema: []
  },
  create(context) {
    const vx = createVitarxContext(context)

    return {
      /**
       * 监听所有函数调用表达式，检测是否在 async 函数中调用生命周期钩子。
       * @param node - CallExpression 节点
       */
      CallExpression(node: TSESTree.CallExpression) {
        const hookName = findAsyncApiCall(node, vx, VITARX_LIFECYCLE_HOOKS)
        if (hookName !== undefined) {
          context.report({
            node,
            messageId: 'asyncLifecycleCall',
            data: { hook: hookName }
          })
        }
      }
    }
  }
})
