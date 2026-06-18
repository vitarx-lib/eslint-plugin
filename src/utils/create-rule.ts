/**
 * 规则工厂模块 — 提供 createRule 函数用于创建 ESLint 规则。
 *
 * 职责边界：
 * - 封装 @typescript-eslint/utils 的 RuleCreator
 * - 统一规则的文档 URL 生成逻辑
 * - 不包含任何具体规则逻辑
 */

import { ESLintUtils } from '@typescript-eslint/utils'

/**
 * 创建 ESLint 规则的工厂函数。
 *
 * 自动填充 meta.docs.url，避免每个规则手动编写。
 *
 * @param options - 规则定义选项
 * @returns ESLint 规则对象
 */
export const createRule = ESLintUtils.RuleCreator(
  (ruleName) => `https://github.com/vitarx-lib/eslint-plugin/blob/main/docs/rules/${ruleName}.md`
)
