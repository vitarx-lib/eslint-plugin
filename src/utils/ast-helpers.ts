/**
 * AST 辅助函数模块 — 提供通用的 AST 节点检查工具。
 *
 * 职责边界：
 * - 只包含与 vitarx 无关的通用 AST 操作
 * - 不依赖 ESLint context 或 scope 分析
 * - 所有函数均为纯函数，无副作用
 */

import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'

/**
 * 判断节点是否为函数类型（声明、表达式、箭头函数）
 * @param node - AST 节点
 * @returns 是否为函数节点
 */
export function isFunctionNode(node: TSESTree.Node): node is TSESTree.FunctionLike {
  return (
    node.type === AST_NODE_TYPES.FunctionDeclaration ||
    node.type === AST_NODE_TYPES.FunctionExpression ||
    node.type === AST_NODE_TYPES.ArrowFunctionExpression
  )
}

/**
 * 判断节点是否在 async 函数内部。
 *
 * 从当前节点向上遍历父节点链，如果遇到任何 async 函数则返回 true。
 * 注意：如果当前节点本身就是一个 async 函数的直接子节点，也会返回 true。
 *
 * @param node - 起始 AST 节点
 * @returns 是否在 async 函数作用域内
 */
export function isInAsyncFunction(node: TSESTree.Node): boolean {
  let current: TSESTree.Node | null | undefined = node.parent
  while (current != null) {
    if (isFunctionNode(current) && current.async) {
      return true
    }
    current = current.parent
  }
  return false
}

/**
 * 判断节点是否为基本类型字面量。
 *
 * 检测以下类型：
 * - Literal（字符串、数字、布尔值、null、BigInt）
 * - TemplateLiteral（模板字符串，始终为 string 类型）
 * - UnaryExpression（一元负号 + 数字字面量，如 -1）
 *
 * @param node - AST 节点
 * @returns 是否为基本类型字面量
 */
export function isPrimitiveLiteral(node: TSESTree.Node): boolean {
  // 字符串、数字、布尔值、null、BigInt 字面量
  if (node.type === AST_NODE_TYPES.Literal) {
    const valueType = typeof node.value
    return (
      valueType === 'string' ||
      valueType === 'number' ||
      valueType === 'boolean' ||
      valueType === 'bigint' ||
      node.value === null
    )
  }

  // 模板字符串 — 始终为 string 类型
  if (node.type === AST_NODE_TYPES.TemplateLiteral) {
    return true
  }

  // 一元负号 + 数字字面量，如 -1
  return (
    node.type === AST_NODE_TYPES.UnaryExpression &&
    node.operator === '-' &&
    node.argument.type === AST_NODE_TYPES.Literal &&
    typeof node.argument.value === 'number'
  )
}

/**
 * 判断 JSX 元素是否为原生 HTML 元素。
 *
 * 原生 HTML 元素的标签名为小写（如 div、span、input），
 * 组件标签名以大写字母开头（如 App、MyComponent）。
 *
 * 注意：自定义元素（Web Components，如 <my-component>）标签名
 * 虽以小写字母开头但包含连字符，不应被识别为原生 HTML 元素。
 *
 * @param node - JSX 元素节点
 * @returns 是否为原生 HTML 元素
 */
export function isNativeHtmlElement(node: TSESTree.JSXElement): boolean {
  const tagName = node.openingElement.name
  if (tagName.type !== AST_NODE_TYPES.JSXIdentifier) {
    return false
  }
  // 原生 HTML 标签以小写字母开头且不含连字符（连字符为自定义元素）
  return /^[a-z]/.test(tagName.name) && !tagName.name.includes('-')
}
