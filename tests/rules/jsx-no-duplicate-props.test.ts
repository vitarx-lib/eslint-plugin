/**
 * jsx-no-duplicate-props 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-no-duplicate-props.js"

const ruleTester = createRuleTester()

ruleTester.run("jsx-no-duplicate-props", rule, {
  valid: [
    // 无重复属性
    "const App = () => <Comp a={1} b={2} />",
    // 单属性
    "const App = () => <Comp a={1} />",
    // 无属性
    "const App = () => <div />",
    // 不同属性名
    "const App = () => <Comp a={1} b={2} c={3} />",
    // 原生元素无重复
    "const App = () => <input type='text' id='a' />",
    // 大小写敏感：A 和 a 视为不同属性
    "const App = () => <Comp A={1} a={2} />",
    // 大小写敏感：多个大小写不同的属性
    "const App = () => <Comp A={1} a={2} B={3} b={4} />",
    // spread 属性后无重复属性
    "const App = () => <Comp {...props} a={1} b={2} />"
  ],
  invalid: [
    // 重复属性 a
    {
      code: "const App = () => <Comp a={1} a={2} />",
      errors: [{ messageId: "noDuplicateProps", data: { prop: "a" } }]
    },
    // 重复属性（间隔其他属性）
    {
      code: "const App = () => <Comp a={1} b={2} a={3} />",
      errors: [{ messageId: "noDuplicateProps", data: { prop: "a" } }]
    },
    // 多个重复属性
    {
      code: "const App = () => <Comp a={1} a={2} b={3} b={4} />",
      errors: [
        { messageId: "noDuplicateProps", data: { prop: "a" } },
        { messageId: "noDuplicateProps", data: { prop: "b" } }
      ]
    },
    // 同一属性重复三次（报告第二和第三次）
    {
      code: "const App = () => <Comp a={1} a={2} a={3} />",
      errors: [
        { messageId: "noDuplicateProps", data: { prop: "a" } },
        { messageId: "noDuplicateProps", data: { prop: "a" } }
      ]
    },
    // 原生元素重复属性
    {
      code: "const App = () => <input type='text' type='password' />",
      errors: [{ messageId: "noDuplicateProps", data: { prop: "type" } }]
    },
    // spread 与重复属性混合（spread 不参与检查，重复的 a 仍应报告）
    {
      code: "const App = () => <Comp {...props} a={1} a={2} />",
      errors: [{ messageId: "noDuplicateProps", data: { prop: "a" } }]
    },
    // spread 位于重复属性之间（重复的 a 仍应报告）
    {
      code: "const App = () => <Comp a={1} {...props} a={2} />",
      errors: [{ messageId: "noDuplicateProps", data: { prop: "a" } }]
    }
  ]
})
