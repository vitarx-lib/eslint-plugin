/**
 * jsx-first-prop-new-line 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-first-prop-new-line.js"

const ruleTester = createRuleTester()

ruleTester.run("jsx-first-prop-new-line", rule, {
  valid: [
    // 默认 multiline-multiprop：单属性不检查
    { code: `const el = <Comp prop1={1} />` },
    // 默认 multiline-multiprop：单行多属性不检查
    { code: `const el = <Comp prop1={1} prop2={2} />` },
    // 默认 multiline-multiprop：多行且第一个属性已换行
    {
      code: `const el = <Comp
  prop1={1}
  prop2={2} />`
    },
    // 默认 multiline-multiprop：无属性
    { code: `const el = <Comp />` },
    // 默认 multiline-multiprop：非自闭合无属性
    { code: `const el = <Comp></Comp>` },
    // 默认 multiline-multiprop：单属性多行不检查（属性数 < 2）
    {
      code: `const el = <Comp prop={\n  1\n} />`
    },
    // always 模式：第一个属性已换行
    {
      code: `const el = <Comp\n  prop1={1} />`,
      options: ["always"]
    },
    // never 模式：第一个属性在同一行
    {
      code: `const el = <Comp prop1={1}\n  prop2={2} />`,
      options: ["never"]
    },
    // multiline 模式：单行不检查
    {
      code: `const el = <Comp prop1={1} prop2={2} />`,
      options: ["multiline"]
    },
    // multiline 模式：多行且第一个属性已换行
    {
      code: `const el = <Comp\n  prop1={1}\n  prop2={2} />`,
      options: ["multiline"]
    }
  ],
  invalid: [
    // 默认 multiline-multiprop：多行多属性，第一个属性未换行
    {
      code: `const el = <Comp prop1={1}
  prop2={2} />`,
      output: `const el = <Comp
  prop1={1}
  prop2={2} />`,
      errors: [{ messageId: "firstPropNewLine" }]
    },
    // 默认 multiline-multiprop：三个属性，第一个未换行
    {
      code: `const el = <Comp prop1={1} prop2={2}
  prop3={3} />`,
      output: `const el = <Comp
  prop1={1} prop2={2}
  prop3={3} />`,
      errors: [{ messageId: "firstPropNewLine" }]
    },
    // always 模式：第一个属性在同一行
    {
      code: `const el = <Comp prop1={1} />`,
      output: `const el = <Comp\n  prop1={1} />`,
      options: ["always"],
      errors: [{ messageId: "firstPropNewLine" }]
    },
    // never 模式：第一个属性已换行，应合并到同一行
    {
      code: `const el = <Comp\n  prop1={1} />`,
      output: `const el = <Comp prop1={1} />`,
      options: ["never"],
      errors: [{ messageId: "firstPropNewLine" }]
    },
    // multiline 模式：多行且第一个属性未换行
    {
      code: `const el = <Comp prop1={1}
  prop2={2} />`,
      output: `const el = <Comp
  prop1={1}
  prop2={2} />`,
      options: ["multiline"],
      errors: [{ messageId: "firstPropNewLine" }]
    }
  ]
})
