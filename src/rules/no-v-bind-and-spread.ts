/**
 * no-v-bind-and-spread 规则模块 — 禁止在同一元素上同时使用 v-bind 和 {...spread}。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 的属性列表
 * - 检查是否同时存在 v-bind 属性和 JSXSpreadAttribute
 * - 不检查属性的具体值
 *
 * 为什么需要此规则：
 * v-bind 和 {...spread} 都是用于批量绑定属性的语法，
 * 同时使用会导致编译错误或语义冲突，应选择其中一种。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/**
 * 判断 JSX 属性是否为 v-bind 属性。
 *
 * v-bind 属性的 name 为 JSXIdentifier，且 name 为 'v-bind'。
 *
 * @param attr - JSX 属性节点
 * @returns 是否为 v-bind 属性
 */
function isVBindAttribute(attr: TSESTree.JSXAttribute | TSESTree.JSXSpreadAttribute): boolean {
  return (
    attr.type === AST_NODE_TYPES.JSXAttribute &&
    attr.name.type === AST_NODE_TYPES.JSXIdentifier &&
    attr.name.name === 'v-bind'
  )
}

/**
 * 判断 JSX 属性是否为展开属性 {...spread}。
 *
 * @param attr - JSX 属性节点
 * @returns 是否为 JSXSpreadAttribute
 */
function isSpreadAttribute(attr: TSESTree.JSXAttribute | TSESTree.JSXSpreadAttribute): boolean {
  return attr.type === AST_NODE_TYPES.JSXSpreadAttribute
}

export default createRule({
  name: 'no-v-bind-and-spread',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止在同一元素上同时使用 v-bind 和 {...spread}'
    },
    messages: {
      noVBindAndSpread: 'v-bind 和 {...spread} 不能同时使用，请选择其中一种'
    },
    schema: []
  },
  create(context) {
    return {
      /**
       * 监听 JSX 开始标签节点，检查是否同时存在 v-bind 和 spread 属性。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        const hasVBind = node.attributes.some(isVBindAttribute)
        if (!hasVBind) return

        const hasSpread = node.attributes.some(isSpreadAttribute)
        if (!hasSpread) return

        context.report({
          node,
          messageId: 'noVBindAndSpread'
        })
      }
    }
  }
})
