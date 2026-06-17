/**
 * jsx-closing-tag-location 规则模块 — 检测 JSX 闭合标签位置。
 *
 * 职责边界：
 * - 仅检测 JSXElement 的闭合标签（</Comp>）缩进
 * - 比较闭合标签与开始标签的缩进是否一致
 * - 不检测自闭合元素（无闭合标签）
 *
 * 为什么需要此规则：
 * 闭合标签与开始标签缩进不一致会破坏代码的结构对称性，
 * 降低可读性，容易误判元素的嵌套层级。
 */

import type { TSESTree } from "@typescript-eslint/utils"
import { createRule } from "../utils/index.js"

/**
 * 获取指定行文本的行首缩进长度。
 *
 * @param lines - 源码行数组
 * @param line - 行号（1-indexed）
 * @returns 缩进空格数
 */
function getLineIndent(lines: readonly string[], line: number): number {
  const text = lines[line - 1] ?? ""
  return text.match(/^(\s*)/)?.[1].length ?? 0
}

export default createRule({
  name: "jsx-closing-tag-location",
  meta: {
    type: "layout",
    docs: {
      description: "JSX 闭合标签应与开始标签对齐"
    },
    messages: {
      closingTagLocation: "闭合标签应与开始标签对齐"
    },
    fixable: "whitespace",
    schema: []
  },
  create(context) {
    return {
      /**
       * 监听 JSX 元素节点，检查闭合标签缩进是否与开始标签一致。
       * @param node - JSXElement 节点
       */
      JSXElement(node: TSESTree.JSXElement): void {
        const closingElement = node.closingElement
        // 自闭合元素无闭合标签，跳过
        if (closingElement === null) return

        const openingLine = node.openingElement.loc.start.line
        const closingLine = closingElement.loc.start.line

        // 开始标签与闭合标签在同一行，跳过
        if (openingLine === closingLine) return

        const openingIndent = getLineIndent(context.sourceCode.lines, openingLine)
        const closingIndent = getLineIndent(context.sourceCode.lines, closingLine)

        // 缩进一致则正确
        if (openingIndent === closingIndent) return

        // 计算闭合标签行首到 < 之间的偏移范围
        const lineStartOffset = context.sourceCode.getIndexFromLoc({
          line: closingLine,
          column: 0
        })
        const closingStart = closingElement.range[0]

        context.report({
          node: closingElement,
          messageId: "closingTagLocation",
          fix(fixer) {
            return fixer.replaceTextRange(
              [lineStartOffset, closingStart],
              " ".repeat(openingIndent)
            )
          }
        })
      }
    }
  }
})
