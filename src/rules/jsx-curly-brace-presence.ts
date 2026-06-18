/**
 * jsx-curly-brace-presence 规则模块 — 检测 JSX 中不必要的花括号。
 *
 * 职责边界：
 * - 仅检测 JSX 属性值与 JSX 子元素中的花括号使用
 * - 对字符串/数字字面量包裹的花括号进行 "never" 模式检测与修复
 * - 对缺少花括号的字面量进行 "always" 模式检测与修复
 * - 不处理表达式（变量、调用等），这些必须保留花括号
 *
 * 为什么需要此规则：
 * 字符串字面量和数字字面量在 JSX 中无需用花括号包裹，
 * 多余的花括号会降低代码可读性；统一花括号使用风格有助于团队协作。
 */

import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** 花括号存在性策略 */
type CurlyPresence = 'always' | 'never'

/** 规则选项 */
export interface RuleOptions {
  props?: CurlyPresence
  children?: CurlyPresence
}

/** 规则消息 ID */
type MessageIds =
  | 'unnecessaryCurly'
  | 'unnecessaryCurlyChild'
  | 'missingCurly'
  | 'missingCurlyChild'

/** 双引号字符 */
const DOUBLE_QUOTE = '"'
/** 单引号字符 */
const SINGLE_QUOTE = "'"

/**
 * 判断节点是否为字符串或数字字面量。
 *
 * @param node - AST 节点
 * @returns 是否为字符串/数字 Literal
 */
function isStringOrNumberLiteral(node: TSESTree.Node): node is TSESTree.Literal {
  return (
    node.type === AST_NODE_TYPES.Literal &&
    (typeof node.value === 'string' || typeof node.value === 'number')
  )
}

/**
 * 构建属性值 "never" 模式的修复文本（带引号）。
 *
 * 数字直接转为带双引号的字符串；字符串需处理引号转义：
 * - 含双引号但不含单引号时改用单引号包裹
 * - 同时含单双引号时无法安全转换，返回 null
 *
 * @param literal - 字面量节点
 * @returns 修复文本，无法安全修复时返回 null
 */
function buildAttrNeverText(literal: TSESTree.Literal): string | null {
  const value = literal.value
  if (typeof value === 'number') {
    return DOUBLE_QUOTE + String(value) + DOUBLE_QUOTE
  }
  if (typeof value !== 'string') {
    return null
  }
  const str = value
  const hasDouble = str.includes(DOUBLE_QUOTE)
  const hasSingle = str.includes(SINGLE_QUOTE)
  if (hasDouble && hasSingle) {
    return null
  }
  if (hasDouble) {
    return SINGLE_QUOTE + str + SINGLE_QUOTE
  }
  return DOUBLE_QUOTE + str + DOUBLE_QUOTE
}

/**
 * 构建子元素 "never" 模式的修复文本（无引号）。
 *
 * 字符串中若含 JSX 特殊字符（< 或 {）则无法安全转为文本，返回 null。
 *
 * @param literal - 字面量节点
 * @returns 修复文本，无法安全修复时返回 null
 */
function buildChildNeverText(literal: TSESTree.Literal): string | null {
  const value = literal.value
  if (typeof value === 'number') {
    return String(value)
  }
  if (typeof value !== 'string') {
    return null
  }
  const str = value
  if (str.includes('<') || str.includes('{')) {
    return null
  }
  return str
}

/**
 * 转义字符串以便安全地放入 JS 字符串字面量（双引号）中。
 *
 * 转义内容：反斜杠、双引号、换行符、回车符。
 * 换行/回车必须转义，否则生成的字符串字面量会包含裸换行导致语法错误。
 *
 * @param str - 原始字符串
 * @returns 转义后的字符串
 */
function escapeForJsString(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r')
}

/**
 * 判断 JSXExpressionContainer 是否为 JSX 元素或 Fragment 的直接子节点。
 *
 * 通过检查父节点类型区分子元素与属性值场景。
 *
 * @param node - JSXExpressionContainer 节点
 * @returns 是否为 JSX 元素或 Fragment 的直接子节点
 */
function isJsxChild(node: TSESTree.JSXExpressionContainer): boolean {
  return (
    node.parent?.type === AST_NODE_TYPES.JSXElement ||
    node.parent?.type === AST_NODE_TYPES.JSXFragment
  )
}

export default createRule<readonly [RuleOptions], MessageIds>({
  name: 'jsx-curly-brace-presence',
  meta: {
    type: 'layout',
    docs: {
      description: '统一 JSX 中花括号的使用，移除字符串/数字字面量上不必要的花括号'
    },
    fixable: 'code',
    defaultOptions: [{ props: 'never', children: 'never' }],
    messages: {
      unnecessaryCurly: '不必要的花括号',
      unnecessaryCurlyChild: '子元素中不必要的花括号',
      missingCurly: '属性值需要花括号包裹',
      missingCurlyChild: '子元素需要花括号包裹'
    },
    schema: [
      {
        type: 'object',
        properties: {
          props: { type: 'string', enum: ['always', 'never'] },
          children: { type: 'string', enum: ['always', 'never'] }
        },
        additionalProperties: false
      }
    ]
  },
  create(context) {
    const [{ props: propsOption, children: childrenOption }] = context.options

    return {
      /**
       * 监听 JSX 属性节点，检查属性值的花括号使用。
       * @param node - JSXAttribute 节点
       */
      JSXAttribute(node: TSESTree.JSXAttribute): void {
        const value = node.value
        if (value === null) return

        // never 模式：属性值为 {字面量} 时报告并移除花括号
        if (propsOption === 'never' && value.type === AST_NODE_TYPES.JSXExpressionContainer) {
          if (!isStringOrNumberLiteral(value.expression)) return
          const fixText = buildAttrNeverText(value.expression)
          context.report({
            node: value,
            messageId: 'unnecessaryCurly',
            fix: fixText === null ? null : (fixer) => fixer.replaceText(value, fixText)
          })
          return
        }

        // always 模式：属性值为字符串字面量时报告并添加花括号
        if (propsOption === 'always' && value.type === AST_NODE_TYPES.Literal) {
          if (typeof value.value !== 'string') return
          const fixText = '{"' + escapeForJsString(value.value) + '"}'
          context.report({
            node: value,
            messageId: 'missingCurly',
            fix: (fixer) => fixer.replaceText(value, fixText)
          })
        }
      },

      /**
       * 监听 JSX 表达式容器节点，检查子元素的花括号使用。
       * 仅处理作为 JSX 元素直接子节点的表达式容器（非属性值）。
       * @param node - JSXExpressionContainer 节点
       */
      JSXExpressionContainer(node: TSESTree.JSXExpressionContainer): void {
        if (childrenOption !== 'never') return
        if (!isJsxChild(node)) return
        if (!isStringOrNumberLiteral(node.expression)) return

        const fixText = buildChildNeverText(node.expression)
        context.report({
          node,
          messageId: 'unnecessaryCurlyChild',
          fix: fixText === null ? null : (fixer) => fixer.replaceText(node, fixText)
        })
      },

      /**
       * 监听 JSX 文本节点，检查子元素是否缺少花括号（always 模式）。
       * @param node - JSXText 节点
       */
      JSXText(node: TSESTree.JSXText): void {
        if (childrenOption !== 'always') return
        // 跳过纯空白文本
        if (node.value.trim() === '') return

        const fixText = '{"' + escapeForJsString(node.value) + '"}'
        context.report({
          node,
          messageId: 'missingCurlyChild',
          fix: (fixer) => fixer.replaceText(node, fixText)
        })
      }
    }
  }
})
