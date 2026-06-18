/**
 * no-shallow-reactive-nested-mutation 规则模块 — 禁止修改 shallowReactive 的嵌套属性。
 *
 * 职责边界：
 * - 检测对 shallowReactive 变量嵌套属性（深度 > 1）的赋值或更新
 * - 不检测根级属性修改（深度 = 1），根级属性是响应式的
 * - 不检测普通 reactive 的嵌套修改（普通 reactive 深度响应式）
 *
 * 为什么需要此规则：
 * shallowReactive 只对根级属性做浅层响应式追踪，嵌套属性的修改
 * 不会触发视图更新，导致数据和视图不一致。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'

/** MemberExpression 链信息 */
interface MemberChainInfo {
  /** 链的根对象节点 */
  root: TSESTree.Node
  /** MemberExpression 的嵌套深度 */
  depth: number
}

/**
 * 获取 MemberExpression 链的根对象和深度。
 *
 * 例如 `a.b.c` 的根对象是 `a`，深度为 3。
 *
 * @param node - 起始节点
 * @returns 链信息，非 MemberExpression 返回 null
 */
function getMemberChainInfo(node: TSESTree.Node): MemberChainInfo | null {
  let depth = 0
  let current: TSESTree.Node = node
  while (current.type === AST_NODE_TYPES.MemberExpression) {
    depth++
    current = current.object
  }
  if (depth === 0) return null
  return { root: current, depth }
}

export default createRule({
  name: 'no-shallow-reactive-nested-mutation',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止修改 shallowReactive 的嵌套属性，不会触发更新'
    },
    messages: {
      noShallowReactiveNestedMutation:
        '修改 shallowReactive 的嵌套属性不会触发更新，只有根级属性是响应式的'
    },
    schema: []
  },
  create(context) {
    const vitarxContext = createVitarxContext(context)

    /**
     * 检查节点是否为 shallowReactive 嵌套属性的修改。
     *
     * 匹配条件：
     * - 节点是 MemberExpression 链
     * - 链深度 > 1（至少两层，说明是嵌套属性）
     * - 链的根对象是 Identifier，且为 shallowReactive 变量
     *
     * @param node - 赋值或更新表达式的左侧/参数节点
     * @returns 是否匹配
     */
    function isShallowReactiveNestedMutation(node: TSESTree.Node): boolean {
      const info = getMemberChainInfo(node)
      if (!info) return false

      // 深度 <= 1 说明是根级属性修改，是合法的
      if (info.depth <= 1) return false

      // 根对象必须是 Identifier
      if (info.root.type !== AST_NODE_TYPES.Identifier) return false

      return vitarxContext.isVariableFromApi(info.root, 'shallowReactive')
    }

    return {
      AssignmentExpression(node) {
        if (isShallowReactiveNestedMutation(node.left)) {
          context.report({
            node,
            messageId: 'noShallowReactiveNestedMutation'
          })
        }
      },
      UpdateExpression(node) {
        if (isShallowReactiveNestedMutation(node.argument)) {
          context.report({
            node,
            messageId: 'noShallowReactiveNestedMutation'
          })
        }
      }
    }
  }
})
