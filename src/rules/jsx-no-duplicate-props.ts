/**
 * jsx-no-duplicate-props 规则模块 — 禁止重复的 JSX 属性。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 的属性列表
 * - 使用 Map 记录已出现的属性名
 * - 检测重复声明的属性并报告
 * - 不提供自动修复（需开发者决定保留哪个值）
 *
 * 为什么需要此规则：
 * 重复属性在 JSX 中只有最后一个会生效，前面的会被静默覆盖，
 * 这通常是复制粘贴错误，可能导致难以排查的 bug。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule } from '../utils/index.js'

/**
 * 获取 JSX 属性的名称字符串。
 *
 * 仅处理 JSXIdentifier 形式的属性名，
 * JSXNamespacedName（如 xlink:href）返回 null 不参与重复检查。
 *
 * @param attr - JSX 属性节点
 * @returns 属性名字符串，无法识别时返回 null
 */
function getAttributeName(
  attr: TSESTree.JSXAttribute | TSESTree.JSXSpreadAttribute
): string | null {
  if (attr.type !== AST_NODE_TYPES.JSXAttribute) return null
  if (attr.name.type !== AST_NODE_TYPES.JSXIdentifier) return null
  return attr.name.name
}

export default createRule({
  name: 'jsx-no-duplicate-props',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止重复的 JSX 属性'
    },
    messages: {
      noDuplicateProps: '属性 {{prop}} 重复声明'
    },
    schema: []
  },
  create(context) {
    return {
      /**
       * 监听 JSX 开始标签节点，检查是否存在重复属性。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        // 使用 Map 记录属性名首次出现的位置
        const seenProps = new Map<string, TSESTree.JSXAttribute>()

        for (const attr of node.attributes) {
          const propName = getAttributeName(attr)
          if (propName === null) continue

          const firstSeen = seenProps.get(propName)
          if (firstSeen !== undefined) {
            // 重复属性，报告当前（第二个）属性
            context.report({
              node: attr as TSESTree.JSXAttribute,
              messageId: 'noDuplicateProps',
              data: { prop: propName }
            })
          } else {
            seenProps.set(propName, attr as TSESTree.JSXAttribute)
          }
        }
      }
    }
  }
})
