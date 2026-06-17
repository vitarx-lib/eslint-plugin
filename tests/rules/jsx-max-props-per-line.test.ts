/**
 * jsx-max-props-per-line 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-max-props-per-line.js"

const ruleTester = createRuleTester()

ruleTester.run("jsx-max-props-per-line", rule, {
  valid: [
    // 默认 maximum=1 when=multiline：单行不检查
    { code: `const el = <Comp prop1={1} prop2={2} />` },
    // 默认：单属性
    { code: `const el = <Comp prop1={1} />` },
    // 默认：多行每行 1 个属性
    {
      code: `const el = <Comp
  prop1={1}
  prop2={2} />`
    },
    // 默认：无属性
    { code: `const el = <Comp />` },
    // maximum=2 when=multiline：单行不检查
    {
      code: `const el = <Comp prop1={1} prop2={2} prop3={3} />`,
      options: [{ maximum: 2 }]
    },
    // maximum=2 when=multiline：多行每行最多 2 个
    {
      code: `const el = <Comp prop1={1} prop2={2}
  prop3={3} />`,
      options: [{ maximum: 2 }]
    },
    // when=always maximum=2：单行 2 个属性不超标
    {
      code: `const el = <Comp prop1={1} prop2={2} />`,
      options: [{ maximum: 2, when: "always" }]
    }
  ],
  invalid: [
    // 默认：多行时第一行有 2 个属性（超过 1）
    {
      code: `const el = <Comp prop1={1} prop2={2}
  prop3={3} />`,
      errors: [{ messageId: "maxPropsPerLine" }]
    },
    // 默认：多行时中间行有 2 个属性
    {
      code: `const el = <Comp
  prop1={1} prop2={2}
  prop3={3} />`,
      errors: [{ messageId: "maxPropsPerLine" }]
    },
    // when=always：单行 2 个属性超过 1
    {
      code: `const el = <Comp prop1={1} prop2={2} />`,
      options: [{ when: "always" }],
      errors: [{ messageId: "maxPropsPerLine" }]
    },
    // maximum=2 when=multiline：多行时一行有 3 个属性
    {
      code: `const el = <Comp prop1={1} prop2={2} prop3={3}
  prop4={4} />`,
      options: [{ maximum: 2 }],
      errors: [{ messageId: "maxPropsPerLine" }]
    },
    // when=always maximum=1：单行 3 个属性
    {
      code: `const el = <Comp prop1={1} prop2={2} prop3={3} />`,
      options: [{ maximum: 1, when: "always" }],
      errors: [{ messageId: "maxPropsPerLine" }]
    }
  ]
})
