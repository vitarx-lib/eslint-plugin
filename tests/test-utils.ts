/**
 * 测试工具模块 — 提供规则测试的通用配置。
 *
 * 职责边界：
 * - 配置 @typescript-eslint/rule-tester 与 vitest 的集成
 * - 创建预配置的 RuleTester 实例
 * - 统一 TypeScript + JSX 解析配置
 */

import { RuleTester } from '@typescript-eslint/rule-tester'
import { afterAll, describe, it } from 'vitest'

// 配置 RuleTester 使用 vitest 作为测试框架
RuleTester.afterAll = afterAll
RuleTester.it = it
RuleTester.itOnly = it.only
RuleTester.describe = describe

/**
 * 创建预配置的 RuleTester 实例。
 *
 * 默认配置：
 * - 使用 @typescript-eslint/parser（由 rule-tester 内置）
 * - 启用 JSX 支持
 * - 模块化 sourceType
 *
 * @returns 配置好的 RuleTester 实例
 */
export function createRuleTester(): RuleTester {
  return new RuleTester({
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: 'module'
      }
    }
  })
}
