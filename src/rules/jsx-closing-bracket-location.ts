/**
 * jsx-closing-bracket-location 规则模块 — 检测 JSX 闭合括号位置一致性。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 的闭合括号（`>` 或 `/>`）位置
 * - 只在属性跨多行时检查
 * - 不检测闭合标签（</Comp>）的位置
 *
 * 为什么需要此规则：
 * 多行属性的 JSX 元素，闭合括号位置不一致会降低代码可读性。
 * 统一为与开始标签对齐的风格，便于快速识别元素边界。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** 闭合括号位置策略 */
type BracketLocation = 'line-aligned' | 'tag-aligned' | 'after-props' | 'props-aligned'

/** 规则选项对象形式 */
interface LocationOptionObject {
  location?: BracketLocation
}

/**
 * 从规则选项解析闭合括号位置配置。
 *
 * 支持两种形式：
 * - 字符串形式：`"line-aligned"`
 * - 对象形式：`{ location: "line-aligned" }`
 *
 * @param options - 规则上下文选项数组
 * @returns 闭合括号位置策略，默认 "line-aligned"
 */
function resolveLocation(options: readonly unknown[]): BracketLocation {
  const first = options[0]
  if (typeof first === 'string') {
    return first as BracketLocation
  }
  if (first !== null && typeof first === 'object') {
    const loc = (first as LocationOptionObject).location
    if (loc !== undefined) return loc
  }
  return 'line-aligned'
}

/**
 * 获取指定行文本的行首缩进长度。
 *
 * @param lines - 源码行数组
 * @param line - 行号（1-indexed）
 * @returns 缩进空格数
 */
function getLineIndent(lines: readonly string[], line: number): number {
  const text = lines[line - 1] ?? ''
  return text.match(/^(\s*)/)?.[1].length ?? 0
}

/**
 * 计算闭合括号的起始列号。
 *
 * 自闭合标签的闭合括号是 `/>`，起始列号需再减 1。
 *
 * @param node - JSXOpeningElement 节点
 * @returns 闭合括号起始列号（0-indexed）
 */
function getBracketColumn(node: TSESTree.JSXOpeningElement): number {
  const endColumn = node.loc.end.column
  return node.selfClosing ? endColumn - 2 : endColumn - 1
}

/**
 * 计算闭合括号的起始字符偏移。
 *
 * @param node - JSXOpeningElement 节点
 * @returns 闭合括号起始偏移量
 */
function getBracketStart(node: TSESTree.JSXOpeningElement): number {
  const endRange = node.range[1]
  return node.selfClosing ? endRange - 2 : endRange - 1
}

export default createRule({
  name: 'jsx-closing-bracket-location',
  meta: {
    type: 'layout',
    docs: {
      description: 'JSX 闭合括号位置一致性'
    },
    messages: {
      closingBracketLocation: '闭合括号应与开始标签对齐'
    },
    fixable: 'whitespace',
    schema: [
      {
        oneOf: [
          {
            type: 'string',
            enum: ['line-aligned', 'tag-aligned', 'after-props', 'props-aligned']
          },
          {
            type: 'object',
            properties: {
              location: {
                type: 'string',
                enum: ['line-aligned', 'tag-aligned', 'after-props', 'props-aligned']
              }
            },
            additionalProperties: false
          }
        ]
      }
    ]
  },
  create(context) {
    const location = resolveLocation(context.options)

    return {
      /**
       * 监听 JSX 开始标签节点，检查闭合括号位置。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        // 无属性时不检查
        if (node.attributes.length === 0) return

        const lastAttr = node.attributes[node.attributes.length - 1]
        const tagStartLine = node.loc.start.line
        const lastAttrEndLine = lastAttr.loc.end.line

        // 属性与开始标签同行（单行属性），不检查
        if (lastAttrEndLine === tagStartLine) return

        // 计算期望位置
        const expected = computeExpectedLocation(node, location, context.sourceCode.lines)

        // 实际位置
        const bracketLine = node.loc.end.line
        const bracketColumn = getBracketColumn(node)

        // 位置正确则跳过
        if (bracketLine === expected.line && bracketColumn === expected.column) return

        // 生成 fix 前缀
        // after-props 紧跟属性后（同一行，用空格）；其余策略均换行+缩进
        const prefix = location === 'after-props' ? ' ' : '\n' + ' '.repeat(expected.column)

        const lastAttrEnd = lastAttr.range[1]
        const bracketStart = getBracketStart(node)

        context.report({
          node,
          loc: {
            start: { line: bracketLine, column: bracketColumn },
            end: {
              line: bracketLine,
              column: bracketColumn + (node.selfClosing ? 2 : 1)
            }
          },
          messageId: 'closingBracketLocation',
          fix(fixer) {
            // 检查最后属性到闭合括号之间是否包含注释，避免 fix 删除注释
            const rangeText = context.sourceCode.text.slice(lastAttrEnd, bracketStart)
            if (rangeText.includes('//') || rangeText.includes('/*')) {
              return null
            }
            return fixer.replaceTextRange([lastAttrEnd, bracketStart], prefix)
          }
        })
      }
    }
  }
})

/**
 * 计算闭合括号的期望位置。
 *
 * @param node - JSXOpeningElement 节点
 * @param location - 位置策略
 * @param lines - 源码行数组
 * @returns 期望的行号和列号
 */
function computeExpectedLocation(
  node: TSESTree.JSXOpeningElement,
  location: BracketLocation,
  lines: readonly string[]
): { line: number; column: number } {
  const lastAttr = node.attributes[node.attributes.length - 1]
  const tagStartLine = node.loc.start.line
  const lastAttrEndLine = lastAttr.loc.end.line

  if (location === 'line-aligned') {
    // 与开始标签行首对齐，在新行
    const tagIndent = getLineIndent(lines, tagStartLine)
    return { line: lastAttrEndLine + 1, column: tagIndent }
  }
  if (location === 'tag-aligned') {
    // 与开始标签的 < 对齐（在新行，列号与开始标签起始列一致）
    return { line: lastAttrEndLine + 1, column: node.loc.start.column }
  }
  if (location === 'after-props') {
    // 紧跟最后一个属性之后（同一行）
    return { line: lastAttrEndLine, column: lastAttr.loc.end.column + 1 }
  }
  // props-aligned：与第一个属性对齐，在新行
  const firstAttr = node.attributes[0]
  const firstAttrIndent = getLineIndent(lines, firstAttr.loc.start.line)
  return { line: lastAttrEndLine + 1, column: firstAttrIndent }
}
