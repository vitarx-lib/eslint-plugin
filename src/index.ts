/**
 * eslint-plugin-vitarx — Vitarx 框架官方 ESLint 插件入口。
 *
 * 职责边界：
 * - 聚合所有规则，统一导出
 * - 提供 recommended 预设配置
 * - 不包含具体规则逻辑
 */
import type { ConfigObject, Plugin } from '@eslint/core'
// 通用 JSX 规则
import jsxBooleanValue from './rules/jsx-boolean-value.js'
import jsxClosingBracketLocation from './rules/jsx-closing-bracket-location.js'
import jsxClosingTagLocation from './rules/jsx-closing-tag-location.js'
import jsxCurlyBracePresence from './rules/jsx-curly-brace-presence.js'
import jsxFirstPropNewLine from './rules/jsx-first-prop-new-line.js'
import jsxIndentProps from './rules/jsx-indent-props.js'
import jsxIndent from './rules/jsx-indent.js'
import jsxMaxPropsPerLine from './rules/jsx-max-props-per-line.js'
import jsxNoDuplicateProps from './rules/jsx-no-duplicate-props.js'
import jsxOneExpressionPerLine from './rules/jsx-one-expression-per-line.js'
import jsxPascalCase from './rules/jsx-pascal-case.js'
import jsxPropsNoMultiSpaces from './rules/jsx-props-no-multi-spaces.js'
import jsxSelfClosingComp from './rules/jsx-self-closing-comp.js'
import jsxSortProps from './rules/jsx-sort-props.js'
import jsxTagSpacing from './rules/jsx-tag-spacing.js'
// vitarx 专属规则
import noAsyncHookCall from './rules/no-async-hook-call.js'
import noAsyncLifecycleCall from './rules/no-async-lifecycle-call.js'
import noAsyncProvideInject from './rules/no-async-provide-inject.js'
import noComputedSideEffect from './rules/no-computed-side-effect.js'
import noDefineExposeInBuilder from './rules/no-define-expose-in-builder.js'
import noReactiveDestructure from './rules/no-reactive-destructure.js'
import noReactiveReassign from './rules/no-reactive-reassign.js'
import noReadonlyMutation from './rules/no-readonly-mutation.js'
import noRefValueInJsx from './rules/no-ref-value-in-jsx.js'
import noShallowReactiveNestedMutation from './rules/no-shallow-reactive-nested-mutation.js'
import noShallowRefMutation from './rules/no-shallow-ref-mutation.js'
import noVBindAndSpread from './rules/no-v-bind-and-spread.js'
import noVModelOnNative from './rules/no-v-model-on-native.js'
import noWatchEffectAsyncCallback from './rules/no-watch-effect-async-callback.js'
import preferRefForPrimitive from './rules/prefer-ref-for-primitive.js'
import requireForKey from './rules/require-for-key.js'
import validVBind from './rules/valid-v-bind.js'

/** 所有规则的映射表 */
const rules = {
  // vitarx 专属规则
  'no-reactive-destructure': noReactiveDestructure,
  'no-reactive-reassign': noReactiveReassign,
  'no-shallow-ref-mutation': noShallowRefMutation,
  'no-shallow-reactive-nested-mutation': noShallowReactiveNestedMutation,
  'prefer-ref-for-primitive': preferRefForPrimitive,
  'no-readonly-mutation': noReadonlyMutation,
  'no-ref-value-in-jsx': noRefValueInJsx,
  'no-async-lifecycle-call': noAsyncLifecycleCall,
  'no-async-hook-call': noAsyncHookCall,
  'no-async-provide-inject': noAsyncProvideInject,
  'no-v-bind-and-spread': noVBindAndSpread,
  'no-v-model-on-native': noVModelOnNative,
  'valid-v-bind': validVBind,
  'no-watch-effect-async-callback': noWatchEffectAsyncCallback,
  'no-define-expose-in-builder': noDefineExposeInBuilder,
  'no-computed-side-effect': noComputedSideEffect,
  'require-for-key': requireForKey,
  // 通用 JSX 规则
  'jsx-self-closing-comp': jsxSelfClosingComp,
  'jsx-pascal-case': jsxPascalCase,
  'jsx-curly-brace-presence': jsxCurlyBracePresence,
  'jsx-boolean-value': jsxBooleanValue,
  'jsx-tag-spacing': jsxTagSpacing,
  'jsx-closing-bracket-location': jsxClosingBracketLocation,
  'jsx-closing-tag-location': jsxClosingTagLocation,
  'jsx-first-prop-new-line': jsxFirstPropNewLine,
  'jsx-max-props-per-line': jsxMaxPropsPerLine,
  'jsx-sort-props': jsxSortProps,
  'jsx-indent': jsxIndent,
  'jsx-indent-props': jsxIndentProps,
  'jsx-props-no-multi-spaces': jsxPropsNoMultiSpaces,
  'jsx-one-expression-per-line': jsxOneExpressionPerLine,
  'jsx-no-duplicate-props': jsxNoDuplicateProps
} as unknown as Plugin['rules']

/**
 * ESLint For Vitarx 插件对象
 */
const eslintPluginVitarx = {
  meta: {
    name: 'eslint-plugin-vitarx',
    version: '__VERSION__',
    namespace: 'vitarx'
  },
  rules,
  configs: {
    /**
     * recommended 配置 — 启用所有规则。
     *
     * - error 级别：可能导致运行时错误的规则
     * - warn 级别：最佳实践建议类规则
     * - off 级别：个人偏好类规则，默认关闭
     */
    get recommended() {
      return {
        plugins: {
          vitarx: eslintPluginVitarx
        },
        rules: {
          // vitarx 专属规则
          'vitarx/no-reactive-destructure': 'error',
          'vitarx/no-reactive-reassign': 'error',
          'vitarx/no-shallow-ref-mutation': 'error',
          'vitarx/no-shallow-reactive-nested-mutation': 'error',
          'vitarx/prefer-ref-for-primitive': 'error',
          'vitarx/no-readonly-mutation': 'error',
          'vitarx/no-ref-value-in-jsx': 'warn',
          'vitarx/no-async-lifecycle-call': 'error',
          'vitarx/no-async-hook-call': 'error',
          'vitarx/no-async-provide-inject': 'error',
          'vitarx/no-v-bind-and-spread': 'error',
          'vitarx/no-v-model-on-native': 'warn',
          'vitarx/valid-v-bind': 'error',
          'vitarx/no-watch-effect-async-callback': 'warn',
          'vitarx/no-define-expose-in-builder': 'error',
          'vitarx/no-computed-side-effect': 'warn',
          'vitarx/require-for-key': 'warn',
          // 通用 JSX 规则
          'vitarx/jsx-self-closing-comp': 'warn',
          'vitarx/jsx-pascal-case': 'warn',
          'vitarx/jsx-curly-brace-presence': 'warn',
          'vitarx/jsx-boolean-value': 'warn',
          'vitarx/jsx-tag-spacing': 'warn',
          'vitarx/jsx-closing-bracket-location': 'warn',
          'vitarx/jsx-closing-tag-location': 'warn',
          'vitarx/jsx-first-prop-new-line': 'warn',
          'vitarx/jsx-max-props-per-line': 'warn',
          'vitarx/jsx-sort-props': 'off',
          'vitarx/jsx-indent': 'warn',
          'vitarx/jsx-indent-props': 'warn',
          'vitarx/jsx-props-no-multi-spaces': 'warn',
          'vitarx/jsx-one-expression-per-line': 'warn',
          'vitarx/jsx-no-duplicate-props': 'error'
        }
      } as ConfigObject
    }
  }
}

export default eslintPluginVitarx
