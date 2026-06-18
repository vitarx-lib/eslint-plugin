/**
 * no-ref-value-in-jsx 规则模块 — 禁止在 JSX 表达式中使用 ref.value。
 *
 * 职责边界：
 * - 仅检测 JSXExpressionContainer 中的 ref.value 访问（含复合表达式）
 * - 通过 vitarx 上下文判断变量是否为 ref 类型
 * - 不检测普通 JS 代码中的 .value 访问
 *
 * 为什么需要此规则：
 * vitarx 框架在 JSX 模板中会自动解包 ref，使用 .value 是多余的，
 * 且可能导致类型错误或运行时错误。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'

/**
 * 判断 MemberExpression 是否为 ref.value 形式。
 *
 * 形如 `count.value`，其中 object 为 Identifier，property 为名为 'value' 的 Identifier，
 * 且不是计算属性访问（即 count["value"] 不算）。
 *
 * @param node - AST 节点
 * @returns 是否为 ref.value 形式，并返回 object 标识符
 */
function matchRefValueAccess(node: TSESTree.Node): { identifier: TSESTree.Identifier } | null {
  if (node.type !== AST_NODE_TYPES.MemberExpression) return null
  if (node.computed) return null
  if (node.object.type !== AST_NODE_TYPES.Identifier) return null
  if (node.property.type !== AST_NODE_TYPES.Identifier || node.property.name !== 'value') {
    return null
  }
  return { identifier: node.object }
}

/**
 * 获取表达式节点中需要递归检查的子节点。
 *
 * 遍历常见复合表达式的子节点，用于查找嵌套的 ref.value 访问。
 *
 * @param node - 表达式节点
 * @returns 子节点数组
 */
function getChildExpressions(node: TSESTree.Node): TSESTree.Node[] {
  switch (node.type) {
    case AST_NODE_TYPES.BinaryExpression:
    case AST_NODE_TYPES.LogicalExpression:
      return [node.left, node.right]
    case AST_NODE_TYPES.CallExpression:
      return [
        node.callee,
        ...node.arguments.filter(
          (arg): arg is TSESTree.Expression => arg.type !== AST_NODE_TYPES.SpreadElement
        )
      ]
    case AST_NODE_TYPES.MemberExpression: {
      // property 仅在计算访问时需要检查（如 obj[count.value]）
      const children: TSESTree.Node[] = [node.object]
      if (node.computed) children.push(node.property)
      return children
    }
    case AST_NODE_TYPES.ConditionalExpression:
      return [node.test, node.consequent, node.alternate]
    case AST_NODE_TYPES.UnaryExpression:
      return [node.argument]
    case AST_NODE_TYPES.TemplateLiteral:
      return [...node.expressions]
    case AST_NODE_TYPES.ArrayExpression:
      return node.elements.filter(
        (el): el is TSESTree.Expression =>
          el !== null && el !== undefined && el.type !== AST_NODE_TYPES.SpreadElement
      )
    case AST_NODE_TYPES.SpreadElement:
      return [node.argument]
    default:
      return []
  }
}

/**
 * 递归遍历表达式树，查找 ref.value 访问。
 *
 * 对当前节点调用 matchRefValueAccess，若不匹配则递归遍历子节点。
 * 找到第一个匹配即返回对应的标识符。
 *
 * @param node - 表达式节点
 * @returns 找到的 ref.value 访问的标识符，未找到返回 null
 */
function findRefValueInExpression(node: TSESTree.Node): TSESTree.Identifier | null {
  // 先检查当前节点是否为 ref.value 访问
  const matched = matchRefValueAccess(node)
  if (matched !== null) {
    return matched.identifier
  }

  // 递归遍历子节点
  for (const child of getChildExpressions(node)) {
    const found = findRefValueInExpression(child)
    if (found !== null) {
      return found
    }
  }
  return null
}

export default createRule({
  name: 'no-ref-value-in-jsx',
  meta: {
    type: 'suggestion',
    docs: {
      description: '禁止在 JSX 中使用 ref.value，框架会自动解包 ref'
    },
    messages: {
      noValueInJsx: '在 JSX 中不需要使用 .value 访问 ref，框架会自动解包'
    },
    schema: []
  },
  create(context) {
    const vitarxContext = createVitarxContext(context)

    return {
      /**
       * 监听 JSX 表达式容器节点，检测 ref.value 访问。
       *
       * 递归遍历表达式树，查找复合表达式中的 ref.value 访问，
       * 如 {count.value + 1}、{count.value.toString()}、{fn(count.value)}。
       *
       * @param node - JSXExpressionContainer 节点
       */
      JSXExpressionContainer(node: TSESTree.JSXExpressionContainer): void {
        const found = findRefValueInExpression(node.expression)
        if (found === null) return

        // 仅当标识符为 ref 变量时才报错
        if (!vitarxContext.isRefVariable(found)) return

        context.report({
          node,
          messageId: 'noValueInJsx'
        })
      }
    }
  }
})
