/**
 * jsx-one-expression-per-line 规则模块 — 检测每行应只有一个 JSX 表达式。
 *
 * 职责边界：
 * - 仅检测 JSXElement 的 children 中是否有多个 JSX 表达式在同一行
 * - 根据 allow 选项决定是否允许非 JSX 表达式与文本同行
 * - 不提供自动修复（格式化需要完整上下文）
 *
 * 为什么需要此规则：
 * 同一行包含多个 JSX 表达式会降低代码可读性，
 * 每行一个 JSX 表达式使代码结构更清晰。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** allow 选项类型 */
type AllowOption = 'always' | 'never' | 'non-jsx'

/** 规则选项 */
export interface RuleOptions {
  allow?: AllowOption
}

/** 规则消息 ID */
type MessageIds = 'oneExpressionPerLine'

/** JSX 子元素节点联合类型 */
type JSXChild = TSESTree.JSXChild

/**
 * 判断 JSXExpressionContainer 的表达式是否为字符串或数字字面量。
 *
 * 字符串/数字字面量在 "non-jsx" 模式下视为非 JSX 表达式，可与文本同行。
 *
 * @param node - JSXExpressionContainer 节点
 * @returns 是否为字符串/数字字面量
 */
function isStringOrNumberLiteralExpr(node: TSESTree.JSXExpressionContainer): boolean {
  const expr = node.expression
  return (
    expr.type === AST_NODE_TYPES.Literal &&
    (typeof expr.value === 'string' || typeof expr.value === 'number')
  )
}

/**
 * 判断子元素是否需要独占一行（即不能与其他表达式同行）。
 *
 * 策略说明：
 * - "always"：无任何限制，所有子元素均可同行
 * - "never"：所有有内容的子元素都需独占一行
 * - "non-jsx"：JSXElement、JSXFragment 及非字面量表达式容器需独占一行；
 *   纯文本和字符串/数字字面量可与其他表达式同行
 *
 * @param child - JSX 子元素节点
 * @param allow - allow 选项
 * @returns 是否需要独占一行
 */
function isLineExclusive(child: JSXChild, allow: AllowOption): boolean {
  // "always" 模式不限制任何内容
  if (allow === 'always') return false

  if (child.type === AST_NODE_TYPES.JSXText) {
    // 纯空白文本不占用行，无需独占
    if (child.value.trim() === '') return false
    // 有内容的文本仅在 "never" 模式下需独占
    return allow === 'never'
  }

  if (child.type === AST_NODE_TYPES.JSXElement || child.type === AST_NODE_TYPES.JSXFragment) {
    // JSX 元素始终需独占一行（除 "always" 模式外）
    return true
  }

  if (child.type === AST_NODE_TYPES.JSXExpressionContainer) {
    // "never" 模式下所有表达式容器都需独占
    if (allow === 'never') return true
    // "non-jsx" 模式下，字符串/数字字面量可同行，其余需独占
    return !isStringOrNumberLiteralExpr(child)
  }

  return false
}

/**
 * 收集同一行上需独占的子元素，并按行分组。
 *
 * @param children - JSX 子元素数组
 * @param allow - allow 选项
 * @returns 行号到需独占子元素数组的映射
 */
function groupExclusiveByLine(
  children: readonly JSXChild[],
  allow: AllowOption
): Map<number, TSESTree.Node[]> {
  const lineMap = new Map<number, TSESTree.Node[]>()
  for (const child of children) {
    if (!isLineExclusive(child, allow)) continue
    const line = child.loc.start.line
    const existing = lineMap.get(line)
    if (existing === undefined) {
      lineMap.set(line, [child])
    } else {
      existing.push(child)
    }
  }
  return lineMap
}

export default createRule<readonly [RuleOptions], MessageIds>({
  name: 'jsx-one-expression-per-line',
  meta: {
    type: 'layout',
    docs: {
      description: '每行应只有一个 JSX 表达式'
    },
    defaultOptions: [{ allow: 'non-jsx' }],
    messages: {
      oneExpressionPerLine: '每行应只有一个 JSX 表达式'
    },
    schema: [
      {
        type: 'object',
        properties: {
          allow: { type: 'string', enum: ['always', 'never', 'non-jsx'], default: 'non-jsx' }
        },
        additionalProperties: false
      }
    ]
  },
  create(context) {
    const [{ allow = 'non-jsx' }] = context.options

    return {
      /**
       * 监听 JSX 元素节点，检查子元素是否每行只有一个 JSX 表达式。
       * @param node - JSXElement 节点
       */
      JSXElement(node: TSESTree.JSXElement): void {
        const children = node.children
        if (children.length < 2) return

        const lineMap = groupExclusiveByLine(children, allow)

        for (const [, nodes] of lineMap) {
          if (nodes.length <= 1) continue
          // 报告该行第二个及之后的表达式
          for (let i = 1; i < nodes.length; i++) {
            context.report({
              node: nodes[i],
              messageId: 'oneExpressionPerLine'
            })
          }
        }
      }
    }
  }
})
