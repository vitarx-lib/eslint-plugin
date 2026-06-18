/**
 * jsx-indent-props 规则模块 — 检测 JSX 属性缩进规范。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 的属性缩进
 * - 只在属性跨多行时检查（至少一个属性不在开始标签行）
 * - 默认 2 个空格缩进（相对于开始标签）
 *
 * 为什么需要此规则：
 * 多行属性的缩进不一致会降低代码可读性，
 * 统一缩进便于快速识别属性归属和层级。
 */

import type { TSESLint, TSESTree } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** 规则选项接口 */
interface IndentPropsOptions {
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
function resolveOptions(options: readonly unknown[]): Required<IndentPropsOptions> {
  const first = options[0]
  if (typeof first === 'number') {
    return { indentMode: first }
  }
  const obj = (first ?? {}) as IndentPropsOptions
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
 * 检查单个属性的缩进是否符合期望。
 *
 * @param attr - 属性节点
 * @param expectedIndent - 期望缩进空格数
 * @param context - 规则上下文
 */
function checkAttrIndent(
  attr: TSESTree.JSXAttribute | TSESTree.JSXSpreadAttribute,
  expectedIndent: number,
  context: RuleContext
): void {
  const attrLine = attr.loc.start.line
  const actualIndent = getLineIndent(context.sourceCode.lines, attrLine)
  if (actualIndent === expectedIndent) return

  context.report({
    node: attr,
    loc: {
      start: { line: attrLine, column: 0 },
      end: { line: attrLine, column: actualIndent }
    },
    messageId: 'wrongIndent',
    data: { expected: expectedIndent, actual: actualIndent },
    fix(fixer) {
      const lineStartOffset = context.sourceCode.getIndexFromLoc({
        line: attrLine,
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
  name: 'jsx-indent-props',
  meta: {
    type: 'layout',
    docs: {
      description: 'JSX 属性缩进规范'
    },
    messages: {
      wrongIndent: '属性期望缩进 {{expected}} 个空格，但实际为 {{actual}} 个空格'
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
       * 监听 JSX 开始标签节点，检查属性缩进。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        if (node.attributes.length === 0) return

        const tagStartLine = node.loc.start.line
        const tagIndent = getLineIndent(context.sourceCode.lines, tagStartLine)
        const expectedIndent = tagIndent + config.indentMode

        for (const attr of node.attributes) {
          // 跳过与开始标签同行的属性
          if (attr.loc.start.line === tagStartLine) continue
          checkAttrIndent(attr, expectedIndent, context)
        }
      }
    }
  }
})
