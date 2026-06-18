/**
 * no-readonly-mutation 规则模块 — 禁止修改 readonly/shallowReadonly 代理的属性。
 *
 * 职责边界：
 * - 检测对 readonly/shallowReadonly 变量属性的赋值或更新
 * - readonly 为深度只读：所有层级的属性修改都报告
 * - shallowReadonly 为浅层只读：仅根级属性修改报告，嵌套属性可变不报告
 * - 通过遍历 MemberExpression 链找到根对象 Identifier 并统计链深度进行判断
 * - 不检测非只读对象的属性修改
 *
 * 为什么需要此规则：
 * readonly/shallowReadonly 创建的是只读代理，修改其属性在开发模式下
 * 会产生警告，在生产环境下修改静默失败，导致难以排查的 bug。
 * 注意：shallowReadonly 仅对根级属性设为只读，嵌套属性仍是可变的，
 * 因此对 shallowReadonly 嵌套属性的修改不会失败，不应报告。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'

/** 只读代理 API 名称 */
const READONLY_APIS: readonly string[] = ['readonly', 'shallowReadonly']

/** 只读修改检测信息 */
interface ReadonlyMutationInfo {
  /** 命中的只读 API 名称（readonly 或 shallowReadonly） */
  apiName: string
  /** MemberExpression 链的深度（从根对象到赋值点的层数，根级为 1） */
  depth: number
}

export default createRule({
  name: 'no-readonly-mutation',
  meta: {
    type: 'problem',
    docs: {
      description: '禁止修改 readonly/shallowReadonly 代理的属性'
    },
    messages: {
      noReadonlyMutation: '不能修改 {{api}} 创建的只读对象的属性'
    },
    schema: []
  },
  create(context) {
    const vitarxContext = createVitarxContext(context)

    /**
     * 获取节点对应的只读 API 名称及修改深度。
     *
     * 遍历 MemberExpression 链找到根对象 Identifier，判断该 Identifier
     * 是否由 readonly/shallowReadonly 创建，同时统计链深度。
     *
     * 例如 `state.a.b` 的根对象是 `state`，深度为 2；
     * `state.name` 的根对象是 `state`，深度为 1。
     *
     * @param node - 赋值或更新表达式的左侧/参数节点
     * @returns 只读修改信息，不匹配返回 undefined
     */
    function getReadonlyMutationInfo(node: TSESTree.Node): ReadonlyMutationInfo | undefined {
      if (node.type !== AST_NODE_TYPES.MemberExpression) return undefined

      // 遍历 MemberExpression 链找到根对象 Identifier，同时统计深度
      let depth = 0
      let current: TSESTree.Node = node
      while (current.type === AST_NODE_TYPES.MemberExpression) {
        depth++
        current = current.object
      }

      if (current.type !== AST_NODE_TYPES.Identifier) return undefined

      const apiName = vitarxContext.getVariableApiName(current)
      if (apiName && READONLY_APIS.includes(apiName)) {
        return { apiName, depth }
      }
      return undefined
    }

    /**
     * 判断只读修改是否应当报告。
     *
     * - readonly 为深度只读，任意层级的属性修改都应报告
     * - shallowReadonly 为浅层只读，仅根级属性（depth === 1）修改报告，
     *   嵌套属性（depth > 1）是可变的，不报告
     *
     * @param info - 只读修改信息
     * @returns 是否应当报告
     */
    function shouldReportReadonlyMutation(info: ReadonlyMutationInfo): boolean {
      if (info.apiName === 'readonly') return true
      // shallowReadonly 仅根级属性只读，嵌套属性可变
      return info.depth === 1
    }

    return {
      AssignmentExpression(node) {
        const info = getReadonlyMutationInfo(node.left)
        if (info && shouldReportReadonlyMutation(info)) {
          context.report({
            node,
            messageId: 'noReadonlyMutation',
            data: { api: info.apiName }
          })
        }
      },
      UpdateExpression(node) {
        const info = getReadonlyMutationInfo(node.argument)
        if (info && shouldReportReadonlyMutation(info)) {
          context.report({
            node,
            messageId: 'noReadonlyMutation',
            data: { api: info.apiName }
          })
        }
      }
    }
  }
})
