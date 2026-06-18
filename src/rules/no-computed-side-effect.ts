/**
 * no-computed-side-effect 规则模块
 *
 * 职责边界：
 * - 检测 computed 的 getter 函数中是否产生副作用（修改成员属性）
 * - computed 应为纯函数，产生副作用会导致难以追踪的状态变化
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext, isInCallbackDirectScope } from '../utils/index.js'

export default createRule({
  name: 'no-computed-side-effect',
  meta: {
    type: 'suggestion',
    docs: {
      description: '禁止在 computed 的 getter 函数中产生副作用（修改成员属性），computed 应为纯函数'
    },
    messages: {
      noSideEffect: 'computed 的 getter 函数中不应产生副作用，computed 应为纯函数'
    },
    schema: []
  },
  create(context) {
    const vitarx = createVitarxContext(context)

    /**
     * 判断 CallExpression 是否为 computed() 调用。
     * @param call - CallExpression 节点
     * @returns 是否为 computed 调用
     */
    function isComputedCall(call: TSESTree.CallExpression): boolean {
      return vitarx.isApiCall(call, 'computed')
    }

    return {
      // 检测赋值表达式：仅当左侧为成员访问时报告（如 obj.prop = x）
      AssignmentExpression(node) {
        if (node.left.type !== AST_NODE_TYPES.MemberExpression) return

        if (isInCallbackDirectScope(node, isComputedCall)) {
          context.report({
            node,
            messageId: 'noSideEffect'
          })
        }
      },
      // 检测更新表达式：仅当参数为成员访问时报告（如 obj.prop++）
      UpdateExpression(node) {
        if (node.argument.type !== AST_NODE_TYPES.MemberExpression) return

        if (isInCallbackDirectScope(node, isComputedCall)) {
          context.report({
            node,
            messageId: 'noSideEffect'
          })
        }
      }
    }
  }
})
