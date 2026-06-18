/**
 * valid-v-bind 规则模块 — 校验 v-bind 的值必须是对象或 [对象, 排除数组] 格式。
 *
 * 职责边界：
 * - 仅检测 JSXAttribute 中名为 v-bind 的属性
 * - 只检查字面量值，对变量、方法调用、成员访问等无法确定类型的情况不报错
 * - 不检查 v-bind 属性是否与其他属性冲突（由其他规则处理）
 *
 * 为什么需要此规则：
 * v-bind 用于批量绑定属性，其值必须是对象。
 * 数组形式 [对象, 排除数组] 用于指定要排除的属性名，
 * 第二项必须是字符串数组。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import type { RuleContext } from '@typescript-eslint/utils/ts-eslint'
import { createRule, isPrimitiveLiteral } from '../utils/index.js'

/** v-bind 属性名 */
const V_BIND_NAME = 'v-bind'

/**
 * 检查数组形式 v-bind 的第二项是否为排除数组。
 *
 * 只检查字面量值：如果第二项是 Literal（字符串、数字等）则报错，
 * 因为它确定不是数组。对于变量、方法调用等无法确定类型的情况不报错。
 *
 * @param node - ArrayExpression 节点
 * @returns 违规时返回 messageId，否则返回 null
 */
function getArrayExcludeError(node: TSESTree.ArrayExpression): string | null {
  // 数组元素不足两项，无需检查第二项
  if (node.elements.length < 2) {
    return null
  }

  const secondElement = node.elements[1]
  // 空位（hole）或不存在，不报错
  if (secondElement === null || secondElement === undefined) {
    return null
  }
  // SpreadElement 无法确定类型，不报错
  if (secondElement.type === AST_NODE_TYPES.SpreadElement) {
    return null
  }
  // 是数组字面量，有效
  if (secondElement.type === AST_NODE_TYPES.ArrayExpression) {
    return null
  }
  // 是确定类型的字面量但不是数组，报错
  // 包括：Literal（字符串/数字/布尔/null/正则）、ObjectExpression、TemplateLiteral
  if (
    secondElement.type === AST_NODE_TYPES.Literal ||
    secondElement.type === AST_NODE_TYPES.ObjectExpression ||
    secondElement.type === AST_NODE_TYPES.TemplateLiteral
  ) {
    return 'invalidVBindExclude'
  }
  // 其他情况（变量、方法调用、成员访问等）无法确定类型，不报错
  return null
}

/**
 * 检查 v-bind 的值并报告错误。
 *
 * 处理两种值形式：
 * 1. v-bind="string" - 直接字符串字面量，报错
 * 2. v-bind={expr} - 表达式容器，检查表达式类型
 *
 * @param node - JSXAttribute 节点
 * @param context - ESLint 规则上下文
 */
function checkVBindValue(
  node: TSESTree.JSXAttribute,
  context: RuleContext<string, readonly unknown[]>
): void {
  const value = node.value
  if (value === null) return

  // 情况 1: v-bind="string" - 直接字符串字面量
  if (value.type === AST_NODE_TYPES.Literal) {
    context.report({ node, messageId: 'invalidVBind' })
    return
  }

  // 情况 2: v-bind={expr} - 表达式容器
  if (value.type !== AST_NODE_TYPES.JSXExpressionContainer) return

  const expr = value.expression

  // 2a: 基本类型字面量（字符串、数字、布尔值、null、模板字符串、一元负号数字）
  if (isPrimitiveLiteral(expr)) {
    context.report({ node, messageId: 'invalidVBind' })
    return
  }

  // 2b: 数组形式 [对象, 排除数组]，检查第二项
  if (expr.type === AST_NODE_TYPES.ArrayExpression) {
    const errorId = getArrayExcludeError(expr)
    if (errorId !== null) {
      context.report({ node, messageId: errorId })
    }
    return
  }

  // 2c: Identifier/MemberExpression/CallExpression 等 - 无法确定类型，不报错
}

export default createRule({
  name: 'valid-v-bind',
  meta: {
    type: 'problem',
    docs: {
      description: 'v-bind 的值必须是对象或 [对象, 排除数组] 格式'
    },
    messages: {
      invalidVBind: 'v-bind 的值必须是对象',
      invalidVBindExclude: 'v-bind 数组形式的第二项必须是排除属性名数组'
    },
    schema: []
  },
  create(context) {
    return {
      /**
       * 监听 JSX 属性节点，检查 v-bind 的值是否合法。
       * @param node - JSXAttribute 节点
       */
      JSXAttribute(node: TSESTree.JSXAttribute): void {
        if (node.name.type !== AST_NODE_TYPES.JSXIdentifier || node.name.name !== V_BIND_NAME) {
          return
        }
        checkVBindValue(node, context)
      }
    }
  }
})
