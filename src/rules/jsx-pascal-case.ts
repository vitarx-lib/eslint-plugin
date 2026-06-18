/**
 * jsx-pascal-case 规则模块 — 组件名应为 PascalCase 格式。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 的标签名
 * - 区分原生 HTML 标签（全小写字母）与组件名
 * - 检查组件名是否符合 PascalCase 规范
 * - 不提供自动修复（重命名需要上下文信息）
 *
 * 为什么需要此规则：
 * PascalCase 是 JSX 中区分自定义组件与原生 HTML 标签的约定，
 * 统一命名风格可提升代码可读性和可维护性。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** 原生 HTML 标签名正则：小写字母开头，后跟小写字母或数字（如 div、h1、h6） */
const NATIVE_HTML_TAG_PATTERN = /^[a-z][a-z0-9]*$/

/** PascalCase 组件名正则：首字母大写，后跟字母或数字 */
const PASCAL_CASE_PATTERN = /^[A-Z][a-zA-Z0-9]*$/

/**
 * 判断名称是否为原生 HTML 标签。
 *
 * 原生 HTML 标签由小写字母开头，后跟小写字母或数字（如 div、span、h1、h6）。
 * 包含大写字母或非字母数字字符的名称视为组件名。
 *
 * @param name - 标签名称字符串
 * @returns 是否为原生 HTML 标签
 */
function isNativeHtmlTag(name: string): boolean {
  return NATIVE_HTML_TAG_PATTERN.test(name)
}

/**
 * 判断名称是否符合 PascalCase 规范。
 *
 * PascalCase 要求：首字母大写，其余字符为字母或数字。
 *
 * @param name - 标签名称字符串
 * @returns 是否符合 PascalCase
 */
function isPascalCase(name: string): boolean {
  return PASCAL_CASE_PATTERN.test(name)
}

export default createRule({
  name: 'jsx-pascal-case',
  meta: {
    type: 'suggestion',
    docs: {
      description: '组件名应为 PascalCase 格式'
    },
    messages: {
      pascalCase: '组件名 {{name}} 应为 PascalCase 格式'
    },
    schema: []
  },
  create(context) {
    return {
      /**
       * 监听 JSX 开始标签节点，检查组件名是否符合 PascalCase。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        // 仅处理简单标识符形式的标签名
        if (node.name.type !== AST_NODE_TYPES.JSXIdentifier) return

        const tagName = node.name.name
        // 原生 HTML 标签（全小写字母）不检查
        if (isNativeHtmlTag(tagName)) return
        // 符合 PascalCase 的组件名不报告
        if (isPascalCase(tagName)) return

        context.report({
          node: node.name,
          messageId: 'pascalCase',
          data: { name: tagName }
        })
      }
    }
  }
})
