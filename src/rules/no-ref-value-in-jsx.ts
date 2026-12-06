/**
 * no-ref-value-in-jsx 规则模块 — 提示 JSX 中可以安全省略的 ref.value。
 *
 * 职责边界：
 * - 仅检测 JSXExpressionContainer 中表达式为直接的 ref.value 成员访问
 * - 不递归遍历复合表达式（如二元、三元、模板字面量等）
 * - 通过 vitarx 上下文判断变量是否为 ref 类型
 *
 * 为什么需要此规则：
 * vitarx 框架在 JSX 中仅对「简单标识符」形式的 ref 自动解包：
 * - 子元素 `{count}` → 运行时 resolveChild 检测到 ref 后自动解包
 * - 属性值 `attr={count}` → 编译为 `get attr() { return count.value }`
 * - 直接成员访问 `{count.value}` → 编译为 `accessor(count, "value")`，运行时返回 ref 本身后解包
 *
 * 仅在不承担类型收窄或属性约束时，以上场景中的 `.value` 才可省略。
 *
 * 但框架不会深入复合表达式内部解包 ref，以下场景 `.value` 是必需的：
 * - `{count.value + 1}` → 编译为 `expr(() => count.value + 1)`
 * - `{count.value > 0 ? a : b}` → 编译为 `branch(() => count.value > 0 ? ...)`
 * - `` {`${count.value}`} `` → 模板字面量原样保留，不解包
 *
 * 因此本规则仅检测直接的 `ref.value` 访问，不递归遍历复合表达式。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'
import { isConditionalDirective, needsExplicitRefValue } from '../utils/ref-value-context.js'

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

export default createRule({
  name: 'no-ref-value-in-jsx',
  meta: {
    type: 'suggestion',
    docs: {
      description: '避免 JSX 中冗余的 ref.value，保留类型收窄和条件指令所需的显式取值'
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
       * 监听 JSX 表达式容器节点，检测直接的 ref.value 访问。
       *
       * 仅检查直接的 `ref.value`，并排除类型约束与条件指令场景。
       * 不递归遍历复合表达式，因为框架不会自动解包复合表达式内部的 ref，
       * 此时 `.value` 是访问值的必需方式。
       *
       * @param node - JSXExpressionContainer 节点
       */
      JSXExpressionContainer(node: TSESTree.JSXExpressionContainer): void {
        const matched = matchRefValueAccess(node.expression)
        if (matched === null) return

        // 仅当标识符为 ref 变量时才报错
        if (!vitarxContext.isRefVariable(matched.identifier)) return

        if (isConditionalDirective(node) || needsExplicitRefValue(context, node)) return

        context.report({
          node,
          messageId: 'noValueInJsx'
        })
      }
    }
  }
})
