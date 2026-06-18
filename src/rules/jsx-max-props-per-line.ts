/**
 * jsx-max-props-per-line 规则模块 — 限制每行最大属性数量。
 *
 * 职责边界：
 * - 仅检测 JSXOpeningElement 的属性按行分组数量
 * - 根据 when 选项决定是否检查（always 总是检查，multiline 仅多行时检查）
 * - 不提供自动修复（格式化需要完整上下文）
 *
 * 为什么需要此规则：
 * 每行属性过多会降低代码可读性，限制每行属性数量有助于保持代码整洁。
 */

import type { TSESTree } from '@typescript-eslint/utils'
import type { RuleContext } from '@typescript-eslint/utils/ts-eslint'
import { createRule } from '../utils/index.js'

/** 检查时机 */
type WhenOption = 'always' | 'multiline'

/** 规则选项 */
export interface RuleOptions {
  maximum?: number
  when?: WhenOption
}

/** 规则消息 ID */
type MessageIds = 'maxPropsPerLine'

/** JSX 属性节点联合类型 */
type JSXAttr = TSESTree.JSXAttribute | TSESTree.JSXSpreadAttribute

/**
 * 判断是否应对当前元素执行检查。
 *
 * "always" 总是检查；"multiline" 仅在开始标签跨多行时检查。
 *
 * @param node - JSXOpeningElement 节点
 * @param when - 检查时机
 * @returns 是否应检查
 */
function shouldCheck(node: TSESTree.JSXOpeningElement, when: WhenOption): boolean {
  if (when === 'always') return true
  // multiline：仅当开始标签跨多行时检查
  return node.loc.start.line !== node.loc.end.line
}

/**
 * 按行号分组属性节点。
 *
 * @param attributes - JSX 属性节点数组
 * @returns 行号到属性数组的映射
 */
function groupAttrsByLine(attributes: readonly JSXAttr[]): Map<number, JSXAttr[]> {
  const groups = new Map<number, JSXAttr[]>()
  for (const attr of attributes) {
    const line = attr.loc.start.line
    const group = groups.get(line)
    if (group === undefined) {
      groups.set(line, [attr])
    } else {
      group.push(attr)
    }
  }
  return groups
}

/**
 * 检查每行属性数量并报告超出的行。
 *
 * @param node - JSXOpeningElement 节点
 * @param maximum - 每行最大属性数
 * @param when - 检查时机
 * @param context - ESLint 规则上下文
 */
function checkMaxProps(
  node: TSESTree.JSXOpeningElement,
  maximum: number,
  when: WhenOption,
  context: RuleContext<MessageIds, readonly [RuleOptions]>
): void {
  if (!shouldCheck(node, when)) return

  const groups = groupAttrsByLine(node.attributes)
  for (const [, attrs] of groups) {
    if (attrs.length <= maximum) continue
    context.report({
      node: attrs[0],
      messageId: 'maxPropsPerLine',
      data: { max: String(maximum), count: String(attrs.length) }
    })
  }
}

export default createRule<readonly [RuleOptions], MessageIds>({
  name: 'jsx-max-props-per-line',
  meta: {
    type: 'layout',
    docs: {
      description: '限制 JSX 每行最大属性数量'
    },
    defaultOptions: [{ maximum: 1, when: 'multiline' }],
    messages: {
      maxPropsPerLine: '每行最多 {{max}} 个属性，但当前行有 {{count}} 个'
    },
    schema: [
      {
        type: 'object',
        properties: {
          maximum: { type: 'number', minimum: 1, default: 1 },
          when: { type: 'string', enum: ['always', 'multiline'], default: 'multiline' }
        },
        additionalProperties: false
      }
    ]
  },
  create(context) {
    const [{ maximum = 1, when = 'multiline' }] = context.options

    return {
      /**
       * 监听 JSX 开始标签节点，检查每行属性数量。
       * @param node - JSXOpeningElement 节点
       */
      JSXOpeningElement(node: TSESTree.JSXOpeningElement): void {
        checkMaxProps(node, maximum, when, context)
      }
    }
  }
})
