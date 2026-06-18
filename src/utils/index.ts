/**
 * 工具模块统一导出 — 聚合所有工具函数和类型。
 */

export { createRule } from './create-rule.js'
export {
  createVitarxContext,
  VITARX_LIFECYCLE_HOOKS,
  VITARX_COMPOSITION_HOOKS,
  VITARX_REF_APIS,
  VITARX_REACTIVE_APIS,
  VITARX_READONLY_APIS
} from './vitarx-api.js'
export type { VitarxContext } from './vitarx-api.js'
export {
  isFunctionNode,
  isInAsyncFunction,
  isPrimitiveLiteral,
  isNativeHtmlElement
} from './ast-helpers.js'
export { findAsyncApiCall, isInCallbackDirectScope } from './rule-helpers.js'
