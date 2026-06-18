/**
 * jsx-indent 规则模块 — 检测 JSX 缩进规范。
 *
 * 职责边界：
 * - 仅检测 JSXElement 和 JSXFragment 的子元素缩进
 * - 检查 JSXElement、JSXText、JSXExpressionContainer、JSXFragment 类型的子元素
 * - 默认 2 个空格缩进
 *
 * 为什么需要此规则：
 * 统一的缩进风格是代码可读性的基础，
 * 错误的缩进会误导开发者对嵌套层级的判断。
 */

import type { TSESLint, TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** 规则选项接口 */
interface IndentOptions {
  indentMode?: number
}

/** 规则上下文类型 */
type RuleContext = TSESLint.RuleContext<'wrongIndent', readonly unknown[]>

/**
 * 从规则选项解析配置，填充默认值。
 *
 * 支持数字形式（如 2）和对象形式（如 { indentMode: 2 }）。
 *
 * @param options - 规则上下文选项数组
 * @returns 完整的配置对象
 */
function resolveOptions(options: readonly unknown[]): Required<IndentOptions> {
  const first = options[0]
  if (typeof first === 'number') {
    return { indentMode: first }
  }
  const obj = (first ?? {}) as IndentOptions
  return { indentMode: obj.indentMode ?? 2 }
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
 * 获取 JSXElement 或 JSXFragment 开始标签的起始行号。
 *
 * @param node - JSXElement 或 JSXFragment 节点
 * @returns 开始标签所在行号
 */
function getOpeningStartLine(node: TSESTree.JSXElement | TSESTree.JSXFragment): number {
  return node.type === AST_NODE_TYPES.JSXElement
    ? node.openingElement.loc.start.line
    : node.openingFragment.loc.start.line
}

/**
 * 查找 JSXText 中第一个非空白内容所在行号。
 *
 * JSXText 可能包含多行，需要定位到第一个有实际内容的行。
 *
 * @param node - JSXText 节点
 * @returns 第一个非空白行号，-1 表示全部为空白
 */
function findFirstContentLine(node: TSESTree.JSXText): number {
  const lines = node.value.split(/\r?\n/)
  let currentLine = node.loc.start.line
  for (const line of lines) {
    if (line.trim() !== '') {
      return currentLine
    }
    currentLine++
  }
  return -1
}

/**
 * 检查单个子元素的缩进是否符合期望。
 *
 * 支持的子元素类型：JSXElement、JSXText、JSXExpressionContainer、JSXFragment。
 * JSXExpressionContainer 的缩进取其起始位置。
 *
 * @param child - 子元素节点
 * @param parentStartLine - 父元素开始标签行号
 * @param expectedIndent - 期望缩进空格数
 * @param context - 规则上下文
 */
function checkChildIndent(
  child:
    | TSESTree.JSXElement
    | TSESTree.JSXText
    | TSESTree.JSXExpressionContainer
    | TSESTree.JSXFragment,
  parentStartLine: number,
  expectedIndent: number,
  context: RuleContext
): void {
  const lines = context.sourceCode.lines

  // 根据子元素类型确定检查目标行
  let targetLine: number
  if (child.type === AST_NODE_TYPES.JSXText) {
    // 跳过纯空白文本
    if (child.value.trim() === '') return
    targetLine = findFirstContentLine(child)
    if (targetLine === -1) return
  } else {
    // JSXElement、JSXExpressionContainer、JSXFragment 均取起始行
    targetLine = child.loc.start.line
  }

  // 跳过与父元素开始标签同行的子元素
  if (targetLine === parentStartLine) return

  const actualIndent = getLineIndent(lines, targetLine)
  if (actualIndent === expectedIndent) return

  context.report({
    node: child,
    loc: {
      start: { line: targetLine, column: 0 },
      end: { line: targetLine, column: actualIndent }
    },
    messageId: 'wrongIndent',
    data: { expected: expectedIndent, actual: actualIndent },
    fix(fixer) {
      const lineStartOffset = context.sourceCode.getIndexFromLoc({
        line: targetLine,
        column: 0
      })
      return fixer.replaceTextRange(
        [lineStartOffset, lineStartOffset + actualIndent],
        ' '.repeat(expectedIndent)
      )
    }
  })
}

export default createRule({
  name: 'jsx-indent',
  meta: {
    type: 'layout',
    docs: {
      description: 'JSX 缩进规范'
    },
    messages: {
      wrongIndent: '期望缩进 {{expected}} 个空格，但实际为 {{actual}} 个空格'
    },
    fixable: 'whitespace',
    schema: [
      {
        oneOf: [
          {
            type: 'number',
            enum: [2, 4]
          },
          {
            type: 'object',
            properties: {
              indentMode: { type: 'number', enum: [2, 4] }
            },
            additionalProperties: false
          }
        ]
      }
    ]
  },
  create(context) {
    const config = resolveOptions(context.options)

    return {
      /**
       * 检查 JSXElement / JSXFragment 子元素缩进。
       * @param node - JSXElement 或 JSXFragment 节点
       */
      'JSXElement, JSXFragment'(node: TSESTree.JSXElement | TSESTree.JSXFragment): void {
        const parentStartLine = getOpeningStartLine(node)
        const parentIndent = getLineIndent(context.sourceCode.lines, parentStartLine)
        const expectedIndent = parentIndent + config.indentMode

        for (const child of node.children) {
          if (
            child.type === AST_NODE_TYPES.JSXElement ||
            child.type === AST_NODE_TYPES.JSXText ||
            child.type === AST_NODE_TYPES.JSXExpressionContainer ||
            child.type === AST_NODE_TYPES.JSXFragment
          ) {
            checkChildIndent(child, parentStartLine, expectedIndent, context)
          }
        }
      }
    }
  }
})
