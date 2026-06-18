/**
 * jsx-boolean-value 规则模块 — 布尔属性简写一致性。
 *
 * 职责边界：
 * - 仅检测 JSXAttribute 节点
 * - 根据选项（"never" 或 "always"）检查布尔属性的写法
 * - 提供自动修复
 * - 不检查非布尔属性
 *
 * 为什么需要此规则：
 * 统一布尔属性的写法可提升代码一致性。
 * 默认 "never" 模式推荐使用简写 `<input disabled />` 而非 `<input disabled={true} />`。
 */

import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/** 规则选项类型 */
type BooleanValueOption = 'never' | 'always'

/**
 * 判断节点是否为布尔字面量 true。
 *
 * @param node - AST 节点
 * @returns 是否为字面量 true
 */
function isTrueLiteral(node: TSESTree.Node): boolean {
  return node.type === AST_NODE_TYPES.Literal && node.value === true
}

/**
 * 判断属性值是否为 `={true}` 形式（应简写的目标）。
 *
 * @param value - JSX 属性值节点
 * @returns 是否为 `{true}` 表达式
 */
function isTrueExpressionValue(value: TSESTree.JSXAttribute['value']): boolean {
  if (value === null) return false
  if (value.type !== AST_NODE_TYPES.JSXExpressionContainer) return false
  return isTrueLiteral(value.expression)
}

export default createRule({
  name: 'jsx-boolean-value',
  meta: {
    type: 'layout',
    docs: {
      description: '布尔属性简写一致性'
    },
    fixable: 'code',
    messages: {
      booleanValue: '布尔属性不需要显式传 {true}，直接使用属性名即可',
      booleanValueAlways: '布尔属性应显式传 {true}'
    },
    schema: [
      {
        type: 'string',
        enum: ['never', 'always'],
        default: 'never'
      }
    ]
  },
  create(context) {
    const [option] = context.options as [BooleanValueOption?]
    const mode: BooleanValueOption = option ?? 'never'

    return {
      /**
       * 监听 JSX 属性节点，根据模式检查布尔属性写法。
       * @param node - JSXAttribute 节点
       */
      JSXAttribute(node: TSESTree.JSXAttribute): void {
        if (mode === 'never') {
          // "never" 模式：禁止 disabled={true}，应使用 disabled 简写
          // false 字面量（disabled={false}）不简写，保持原样
          if (!isTrueExpressionValue(node.value)) return

          context.report({
            node,
            messageId: 'booleanValue',
            fix(fixer) {
              // 移除从属性名末尾到属性值末尾的文本（即 "={true}"）
              return fixer.removeRange([node.name.range[1], node.value!.range[1]])
            }
          })
        } else {
          // "always" 模式：禁止简写 disabled，应使用 disabled={true}
          // 有值的属性不处理（包括 disabled={true} 和 disabled={false}）
          if (node.value !== null) return

          context.report({
            node,
            messageId: 'booleanValueAlways',
            fix(fixer) {
              return fixer.insertTextAfter(node.name, '={true}')
            }
          })
        }
      }
    }
  }
})
