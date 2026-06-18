/**
 * jsx-first-prop-new-line 规则模块 — 检测多行属性时第一个属性的换行位置。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 的第一个属性行位置
 * - 根据策略（always/never/multiline/multiline-multiprop）判断是否应换行
 * - 提供自动修复（插入换行或合并到同一行）
 *
 * 为什么需要此规则：
 * 当 JSX 元素属性跨多行书写时，第一个属性应换行以保持一致的代码风格，
 * 避免标签名与属性混在同一行导致可读性下降。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import type { RuleContext } from '@typescript-eslint/utils/ts-eslint'
import { createRule } from '../utils/index.js'

/** 换行策略 */
type NewLineOption = 'always' | 'never' | 'multiline' | 'multiline-multiprop'

/** 规则消息 ID */
type MessageIds = 'firstPropNewLine'

/** 规则选项（字符串枚举，默认 multiline-multiprop） */
export type RuleOptions = NewLineOption

/**
 * 获取指定行号的行首空白字符。
 *
 * @param context - ESLint 规则上下文
 * @param line - 行号（1-based）
 * @returns 行首空白字符串
 */
function getLineLeadingWhitespace(
  context: RuleContext<MessageIds, readonly [RuleOptions]>,
  line: number
): string {
  const lines = context.sourceCode.text.split('\n')
  const lineText = lines[line - 1] ?? ''
  const match = lineText.match(/^[ \t]*/)
  return match ? match[0] : ''
}

/**
 * 判断 JSX 开始标签是否跨多行。
 *
 * 通过比较开始标签的起始行与结束行判断。
 *
 * @param node - JSXOpeningElement 节点
 * @returns 是否跨多行
 */
function isOpeningMultiline(node: TSESTree.JSXOpeningElement): boolean {
  return node.loc.start.line !== node.loc.end.line
}

/**
 * 计算第一个属性换行后应使用的缩进。
 *
 * 优先复用已换行属性的缩进；若无属性换行则使用标签缩进 + 2 个空格。
 *
 * @param context - ESLint 规则上下文
 * @param node - JSXOpeningElement 节点
 * @returns 缩进字符串
 */
function getFirstPropIndent(
  context: RuleContext<MessageIds, readonly [RuleOptions]>,
  node: TSESTree.JSXOpeningElement
): string {
  const tagNameLine = node.name.loc.start.line
  for (const attr of node.attributes) {
    if (attr.loc.start.line !== tagNameLine) {
      return getLineLeadingWhitespace(context, attr.loc.start.line)
    }
  }
  const tagIndent = getLineLeadingWhitespace(context, node.loc.start.line)
  return tagIndent + '  '
}

/**
 * 根据策略判断是否应报告第一个属性未换行。
 *
 * @param node - JSXOpeningElement 节点
 * @param option - 换行策略
 * @returns 是否应报告
 */
function shouldReportNewLine(node: TSESTree.JSXOpeningElement, option: NewLineOption): boolean {
  if (node.attributes.length === 0) return false
  const tagNameLine = node.name.loc.start.line
  const firstAttrLine = node.attributes[0].loc.start.line
  const firstAttrOnTagLine = firstAttrLine === tagNameLine

  switch (option) {
    case 'always':
      return firstAttrOnTagLine
    case 'never':
      return !firstAttrOnTagLine
    case 'multiline':
      return isOpeningMultiline(node) && firstAttrOnTagLine
    case 'multiline-multiprop':
      return node.attributes.length >= 2 && isOpeningMultiline(node) && firstAttrOnTagLine
    default:
      return false
  }
}

export default createRule<readonly [RuleOptions], MessageIds>({
  name: 'jsx-first-prop-new-line',
  meta: {
    type: 'layout',
    docs: {
      description: '多行属性时第一个属性应换行'
    },
    fixable: 'code',
    defaultOptions: ['multiline-multiprop'],
    messages: {
      firstPropNewLine: '多行属性时第一个属性应换行'
    },
    schema: [
      {
        type: 'string',
        enum: ['always', 'never', 'multiline', 'multiline-multiprop'],
        default: 'multiline-multiprop'
      }
    ]
  },
  create(context) {
    const [option] = context.options

    return {
      /**
       * 监听 JSX 开始标签节点，检查第一个属性的换行位置。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        if (!shouldReportNewLine(node, option)) return

        const nameEnd = node.name.range[1]
        const firstAttrStart = node.attributes[0].range[0]
        const tagNameLine = node.name.loc.start.line
        const firstAttrLine = node.attributes[0].loc.start.line
        const firstAttrOnTagLine = firstAttrLine === tagNameLine

        context.report({
          node,
          messageId: 'firstPropNewLine',
          fix: (fixer) => {
            if (firstAttrOnTagLine) {
              // 第一个属性在标签行：插入换行 + 缩进
              const indent = getFirstPropIndent(context, node)
              return fixer.replaceTextRange([nameEnd, firstAttrStart], '\n' + indent)
            }
            // 第一个属性已换行（never 模式）：合并到标签行
            return fixer.replaceTextRange([nameEnd, firstAttrStart], ' ')
          }
        })
      }
    }
  }
})
