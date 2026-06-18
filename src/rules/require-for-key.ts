/**
 * require-for-key 规则 — 检测 For 组件缺少 key 属性。
 *
 * 职责边界：
 * - 检测从 vitarx 导入的 For 组件（支持命名导入和命名空间导入两种形式）
 * - 检查 JSX 属性中是否存在 key
 * - 不检查 key 的值是否有效（静态分析无法确定）
 */

import type { TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createRule, createVitarxContext } from '../utils/index.js'

export default createRule({
  name: 'require-for-key',
  meta: {
    type: 'suggestion',
    docs: {
      description: 'For 组件应提供 key 属性以优化列表渲染性能'
    },
    messages: {
      missingKey: 'For 组件缺少 key 属性，提供 key 可以帮助框架高效复用和移动 DOM 节点'
    },
    schema: []
  },
  create(context) {
    const vx = createVitarxContext(context)

    /**
     * 检查 JSX 元素名称是否为 vitarx 的 For 组件。
     *
     * 支持两种形式：
     * 1. 命名导入：`import { For } from 'vitarx'` → `<For>`
     * 2. 命名空间导入：`import * as vx from 'vitarx'` → `<vx.For>`
     *
     * @param name - JSX 元素名称节点
     * @returns 是否为 For 组件
     */
    function isForComponent(name: TSESTree.JSXOpeningElement['name']): boolean {
      // 命名导入形式：<For>
      if (name.type === AST_NODE_TYPES.JSXIdentifier) {
        return vx.getImportedApiName(name.name) === 'For'
      }

      // 命名空间导入形式：<vx.For>
      if (name.type === AST_NODE_TYPES.JSXMemberExpression) {
        // object 必须是 JSXIdentifier（命名空间别名，如 vx）
        if (name.object.type !== AST_NODE_TYPES.JSXIdentifier) return false
        // property 必须是 JSXIdentifier 且名为 For
        if (name.property.name !== 'For') return false
        // 校验 object 是否为 vitarx 命名空间导入别名
        return vx.isVitarxNamespace(name.object.name)
      }

      return false
    }

    /**
     * 检查属性列表中是否存在 key 属性。
     * @param attributes - JSX 属性节点数组
     * @returns 是否存在 key 属性
     */
    function hasKeyAttribute(attributes: TSESTree.JSXOpeningElement['attributes']): boolean {
      return attributes.some(
        (attr) => attr.type === AST_NODE_TYPES.JSXAttribute && attr.name.name === 'key'
      )
    }

    return {
      JSXOpeningElement(node) {
        if (!isForComponent(node.name)) return
        if (hasKeyAttribute(node.attributes)) return

        context.report({
          node,
          messageId: 'missingKey'
        })
      }
    }
  }
})
