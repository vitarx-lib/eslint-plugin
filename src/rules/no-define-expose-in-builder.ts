/**
 * no-define-expose-in-builder 规则模块
 *
 * 职责边界：
 * - 检测在 builder() 回调函数中调用 defineExpose() 的情况
 * - builder 创建的是纯函数视图，没有独立的组件实例，defineExpose 在此处无效
 */

import type { TSESTree } from "@typescript-eslint/utils"
import { createRule, createVitarxContext, isInCallbackDirectScope } from "../utils/index.js"

export default createRule({
  name: "no-define-expose-in-builder",
  meta: {
    type: "problem",
    docs: {
      description: "禁止在 builder() 回调函数中调用 defineExpose()，builder 视图函数没有组件实例"
    },
    messages: {
      noDefineExposeInBuilder:
        "builder 视图函数没有组件实例，defineExpose 在此处无效，请使用普通函数组件"
    },
    schema: []
  },
  create(context) {
    const vitarx = createVitarxContext(context)

    /**
     * 判断 CallExpression 是否为 builder() 调用。
     * @param call - CallExpression 节点
     * @returns 是否为 builder 调用
     */
    function isBuilderCall(call: TSESTree.CallExpression): boolean {
      return vitarx.isApiCall(call, "builder")
    }

    return {
      CallExpression(node) {
        // 仅检测 defineExpose 调用
        if (!vitarx.isApiCall(node, "defineExpose")) return

        // 判断该调用是否位于 builder 回调的直接作用域中
        // 嵌套函数中的 defineExpose 不应报告
        if (isInCallbackDirectScope(node, isBuilderCall)) {
          context.report({
            node,
            messageId: "noDefineExposeInBuilder"
          })
        }
      }
    }
  }
})
