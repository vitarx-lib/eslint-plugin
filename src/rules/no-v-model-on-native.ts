/**
 * no-v-model-on-native 规则模块 — 禁止在原生 HTML 元素上使用 v-model。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 上的 v-model 属性
 * - 通过 isNativeHtmlElement 判断元素是否为原生 HTML 元素
 * - 不检查 v-model 的具体值
 *
 * 为什么需要此规则：
 * v-model 仅用于组件的 modelValue 绑定，在原生 HTML 元素上使用 v-model
 * 会导致运行时错误或不符合预期的行为。原生元素应使用 value + onInput 等方式手动绑定。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, isNativeHtmlElement } from '../utils/index.js'

/**
 * 判断 JSX 属性是否为 v-model 属性。
 *
 * @param attr - JSX 属性节点
 * @returns 是否为 v-model 属性
 */
function isVModelAttribute(attr: TSESTree.JSXAttribute | TSESTree.JSXSpreadAttribute): boolean {
  return (
    attr.type === AST_NODE_TYPES.JSXAttribute &&
    attr.name.type === AST_NODE_TYPES.JSXIdentifier &&
    attr.name.name === 'v-model'
  )
}

/**
 * 判断 JSX 开始标签所属的元素是否为原生 HTML 元素。
 *
 * 通过访问 openingElement.parent 获取 JSXElement，
 * 再使用 isNativeHtmlElement 判断。
 *
 * @param node - JSXOpeningElement 节点
 * @returns 是否为原生 HTML 元素
 */
function isOpeningElementNativeHtml(node: TSESTree.JSXOpeningElement): boolean {
  const parent = node.parent
  if (parent == null || parent.type !== AST_NODE_TYPES.JSXElement) {
    return false
  }
  return isNativeHtmlElement(parent)
}

export default createRule({
  name: 'no-v-model-on-native',
  meta: {
    type: 'suggestion',
    docs: {
      description: '禁止在原生 HTML 元素上使用 v-model'
    },
    messages: {
      noVModelOnNative: 'v-model 不应在原生 HTML 元素上使用，它仅用于组件的 modelValue 绑定'
    },
    schema: []
  },
  create(context) {
    return {
      /**
       * 监听 JSX 开始标签节点，检查原生 HTML 元素上是否使用了 v-model。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        const hasVModel = node.attributes.some(isVModelAttribute)
        if (!hasVModel) return

        if (!isOpeningElementNativeHtml(node)) return

        context.report({
          node,
          messageId: 'noVModelOnNative'
        })
      }
    }
  }
})
