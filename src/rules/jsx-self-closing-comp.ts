/**
 * jsx-self-closing-comp 规则模块 — 无子元素的 JSX 元素应自闭合。
 *
 * 职责边界：
 * - 仅检测 JSXElement 节点
 * - 判断元素是否有实际子内容（非空白）
 * - 提供自动修复，将非自闭合空元素转为自闭合形式
 * - 不处理已有子内容的元素
 *
 * 为什么需要此规则：
 * 无子元素的组件使用自闭合形式 `<Comp />` 更简洁清晰，
 * 避免无意义的闭合标签 `<Comp></Comp>` 造成视觉噪音。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/**
 * 判断 JSX 元素的子节点是否为空或仅包含空白文本。
 *
 * 空子节点定义：
 * - children 数组长度为 0，或
 * - 所有子节点均为 JSXText 且其 value 去除首尾空白后为空字符串
 *
 * @param children - JSX 元素的子节点数组
 * @returns 是否为空或仅空白
 */
function isEmptyOrWhitespaceChildren(children: TSESTree.JSXElement['children']): boolean {
  if (children.length === 0) return true
  return children.every((child) => {
    if (child.type !== AST_NODE_TYPES.JSXText) return false
    return child.value.trim() === ''
  })
}

/**
 * 根据开始标签构建自闭合形式的新文本。
 *
 * 从 openingElement 的源码文本中移除末尾的 ">" 及其前面的空白，
 * 然后追加 " />" 形成自闭合标签。
 *
 * @param openingElement - JSX 开始标签节点
 * @param sourceCode - ESLint 源码对象
 * @returns 自闭合标签文本，如 `<div className="foo" />`
 */
function buildSelfClosingText(
  openingElement: TSESTree.JSXOpeningElement,
  sourceCode: { getText: (node: TSESTree.Node) => string }
): string {
  const openingText = sourceCode.getText(openingElement)
  // openingText 形如 `<div className="foo">`，移除末尾 ">"
  const withoutCloseBracket = openingText.slice(0, -1)
  // 移除 ">" 前可能存在的多余空白（如 `<div >`）
  const trimmed = withoutCloseBracket.replace(/\s+$/, '')
  return `${trimmed} />`
}

export default createRule({
  name: 'jsx-self-closing-comp',
  meta: {
    type: 'layout',
    docs: {
      description: '无子元素的 JSX 元素应自闭合'
    },
    fixable: 'code',
    messages: {
      selfCloseComp: '无子元素的组件应自闭合'
    },
    schema: []
  },
  create(context) {
    return {
      /**
       * 监听 JSXElement 节点，检测无子元素的非自闭合标签。
       * @param node - JSXElement 节点
       */
      JSXElement(node: TSESTree.JSXElement): void {
        // 无 closingElement 说明已经是自闭合形式，无需处理
        if (node.closingElement === null) return
        // 有实际子内容时不处理
        if (!isEmptyOrWhitespaceChildren(node.children)) return

        const selfClosingText = buildSelfClosingText(node.openingElement, context.sourceCode)

        context.report({
          node,
          messageId: 'selfCloseComp',
          fix(fixer) {
            return fixer.replaceText(node, selfClosingText)
          }
        })
      }
    }
  }
})
