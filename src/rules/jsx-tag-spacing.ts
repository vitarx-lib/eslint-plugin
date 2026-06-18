/**
 * jsx-tag-spacing 规则模块 — 检测 JSX 标签内的空格规范。
 *
 * 职责边界：
 * - 仅检测自闭合标签（selfClosing）的 `/>` 前空格
 * - 支持 always / never / allow 三种策略
 * - 不检测非自闭合标签的闭合方式
 *
 * 为什么需要此规则：
 * 自闭合标签 `/>` 前应保持一致的空格风格，
 * 统一为 `<Comp />` 形式可提升代码可读性。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import type { RuleContext, RuleFixer } from '@typescript-eslint/utils/ts-eslint'
import { createRule } from '../utils/index.js'

/** 空格策略 */
type SpacingOption = 'always' | 'never' | 'allow'

/** 规则选项 */
export interface RuleOptions {
  beforeSelfClosing?: SpacingOption
}

/** 规则消息 ID */
type MessageIds = 'beforeSelfClosing'

/**
 * 查找指定位置之前的连续空白字符范围。
 *
 * 从 index 位置向前扫描，返回空白字符的 [start, end) 区间。
 * 若 index 前无空白字符则返回 null。
 *
 * @param text - 源码文本
 * @param index - 起始位置（指向 `/` 字符）
 * @returns 空白范围 [start, end)，或 null
 */
function findWhitespaceBefore(text: string, index: number): [number, number] | null {
  let start = index
  while (start > 0 && /\s/.test(text[start - 1])) {
    start--
  }
  if (start === index) return null
  return [start, index]
}

/**
 * 检查自闭合标签 `/>` 前的空格并报告。
 *
 * 根据 beforeSelfClosing 选项判断：
 * - "always"：`/` 前应有空白，缺失时报告并插入空格
 * - "never"：`/` 前不应有空白，存在时报告并移除
 * - "allow"：不检查
 *
 * @param node - JSXOpeningElement 节点
 * @param text - 源码文本
 * @param option - beforeSelfClosing 策略
 * @param context - ESLint 规则上下文
 */
function checkBeforeSelfClosing(
  node: TSESTree.JSXOpeningElement,
  text: string,
  option: SpacingOption,
  context: RuleContext<MessageIds, readonly [RuleOptions]>
): void {
  if (option === 'allow') return

  // `/` 位于 range[1] - 2（range[1] 为 `>` 之后的位置）
  const slashIndex = node.range[1] - 2
  const charBeforeSlash = text[slashIndex - 1]
  const hasWhitespace = charBeforeSlash !== undefined && /\s/.test(charBeforeSlash)

  if (option === 'always' && !hasWhitespace) {
    // `/>` 前缺少空格，插入空格
    context.report({
      node,
      messageId: 'beforeSelfClosing',
      fix: (fixer: RuleFixer) => fixer.replaceTextRange([slashIndex, node.range[1]], ' />')
    })
    return
  }

  if (option === 'never' && hasWhitespace) {
    // `/>` 前有多余空格，移除
    const wsRange = findWhitespaceBefore(text, slashIndex)
    if (wsRange === null) return
    context.report({
      node,
      messageId: 'beforeSelfClosing',
      fix: (fixer: RuleFixer) => fixer.replaceTextRange(wsRange, '')
    })
  }
}

export default createRule<readonly [RuleOptions], MessageIds>({
  name: 'jsx-tag-spacing',
  meta: {
    type: 'layout',
    docs: {
      description: '统一 JSX 标签内的空格规范，自闭合标签 /> 前应有一个空格'
    },
    fixable: 'whitespace',
    defaultOptions: [{ beforeSelfClosing: 'always' }],
    messages: {
      beforeSelfClosing: '自闭合标签的 / 前应有一个空格'
    },
    schema: [
      {
        type: 'object',
        properties: {
          beforeSelfClosing: { type: 'string', enum: ['always', 'never', 'allow'] }
        },
        additionalProperties: false
      }
    ]
  },
  create(context) {
    const [{ beforeSelfClosing }] = context.options
    const text = context.sourceCode.text

    return {
      /**
       * 监听 JSX 开始标签节点，检查自闭合标签的空格规范。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        if (!node.selfClosing) return
        checkBeforeSelfClosing(node, text, beforeSelfClosing ?? 'always', context)
      }
    }
  }
})
