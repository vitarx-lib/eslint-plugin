/**
 * no-shallow-ref-mutation 规则模块 — 禁止修改 shallowRef 的内部属性。
 *
 * 职责边界：
 * - 检测对 shallowRef.value.xxx 的赋值或更新操作
 * - 不检测 shallowRef.value = xxx（替换整个 .value 是合法的）
 * - 不检测普通 ref 的属性修改（普通 ref 深度响应式）
 *
 * 为什么需要此规则：
 * shallowRef 只对 .value 的替换做浅层追踪，修改 .value 的内部属性
 * 不会触发视图更新，导致数据和视图不一致。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'

export default createRule({
  name: 'no-shallow-ref-mutation',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止修改 shallowRef 的内部属性，不会触发更新'
    },
    messages: {
      noShallowRefMutation: '修改 shallowRef 的内部属性不会触发更新，请替换整个 .value'
    },
    schema: []
  },
  create(context) {
    const vitarxContext = createVitarxContext(context)

    /**
     * 判断 MemberExpression 是否为 .value 属性访问。
     *
     * 支持两种形式：
     * - 非计算访问：x.value
     * - 计算访问：x["value"]
     *
     * @param node - MemberExpression 节点
     * @returns 是否为 .value 访问
     */
    function isValueAccess(node: TSESTree.MemberExpression): boolean {
      if (!node.computed) {
        return node.property.type === AST_NODE_TYPES.Identifier && node.property.name === 'value'
      }
      // 计算访问仅匹配字符串字面量 "value"
      return (
        node.property.type === AST_NODE_TYPES.Literal &&
        typeof node.property.value === 'string' &&
        node.property.value === 'value'
      )
    }

    /**
     * 检查节点是否包含 shallowRef.value 的属性修改。
     *
     * 遍历 MemberExpression 的 object 链，查找是否存在 shallowRef.value 前缀。
     * 匹配 state.value.name、state.value.a.b 等任意深度的属性修改。
     * 不匹配 state.value = xxx（替换整个 .value 是合法的）。
     *
     * @param node - 赋值或更新表达式的左侧/参数节点
     * @returns 是否匹配 shallowRef.value 属性修改
     */
    function isShallowRefValueMutation(node: TSESTree.Node): boolean {
      // 最外层必须是 MemberExpression（如 x.value.prop 或 x.value.a.b）
      if (node.type !== AST_NODE_TYPES.MemberExpression) return false

      // 遍历 object 链，查找是否存在 shallowRef.value 前缀
      let current: TSESTree.Node = node
      while (current.type === AST_NODE_TYPES.MemberExpression) {
        // 显式标注类型，避免 current = inner 形成循环类型推断（TS7022）
        const inner: TSESTree.Node = current.object
        // 检查 inner 是否为 X.value 形式，且 X 是 shallowRef 变量
        if (
          inner.type === AST_NODE_TYPES.MemberExpression &&
          isValueAccess(inner) &&
          inner.object.type === AST_NODE_TYPES.Identifier &&
          vitarxContext.isVariableFromApi(inner.object, 'shallowRef')
        ) {
          return true
        }
        current = inner
      }
      return false
    }

    return {
      AssignmentExpression(node) {
        if (isShallowRefValueMutation(node.left)) {
          context.report({
            node,
            messageId: 'noShallowRefMutation'
          })
        }
      },
      UpdateExpression(node) {
        if (isShallowRefValueMutation(node.argument)) {
          context.report({
            node,
            messageId: 'noShallowRefMutation'
          })
        }
      }
    }
  }
})
