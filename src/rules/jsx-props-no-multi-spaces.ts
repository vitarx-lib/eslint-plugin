/**
 * jsx-props-no-multi-spaces 规则模块 — 禁止 JSX 属性间有多余空格。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 的属性列表
 * - 检查标签名与首个属性之间、相邻属性之间的文本是否包含多个连续空格
 * - 提供自动修复，将多余空格压缩为单个空格
 *
 * 为什么需要此规则：
 * 属性间多余空格不影响功能但降低代码整洁度，
 * 统一为单个空格可保持代码风格一致。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** 多个连续空格/制表符的正则（仅匹配空格和制表符，不匹配换行，避免误报多行属性） */
const MULTI_SPACES_PATTERN = /^[ \t]{2,}$/

export default createRule({
  name: 'jsx-props-no-multi-spaces',
  meta: {
    type: 'layout',
    docs: {
      description: '禁止 JSX 属性间有多余空格'
    },
    fixable: 'code',
    messages: {
      noMultiSpaces: '属性之间不应有多余空格'
    },
    schema: []
  },
  create(context) {
    /**
     * 检查两个位置之间是否有多余空格，如果有则报告并提供修复。
     *
     * @param startPos - 起始位置（前一个节点的末尾）
     * @param endPos - 结束位置（后一个节点的开头）
     * @param reportNode - 用于报告的节点（后一个节点）
     */
    function checkBetween(startPos: number, endPos: number, reportNode: TSESTree.Node): void {
      const betweenText = context.sourceCode.text.slice(startPos, endPos)
      if (!MULTI_SPACES_PATTERN.test(betweenText)) return

      context.report({
        node: reportNode,
        messageId: 'noMultiSpaces',
        fix(fixer) {
          return fixer.replaceTextRange([startPos, endPos], ' ')
        }
      })
    }

    return {
      /**
       * 监听 JSX 开始标签节点，检查标签名与属性间、相邻属性间是否有多余空格。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        const { attributes, name } = node
        // 无属性时无需检查
        if (attributes.length === 0) return

        // 检查标签名与第一个属性之间
        checkBetween(name.range[1], attributes[0].range[0], attributes[0])

        // 检查相邻属性之间
        for (let i = 1; i < attributes.length; i++) {
          checkBetween(attributes[i - 1].range[1], attributes[i].range[0], attributes[i])
        }
      }
    }
  }
})
