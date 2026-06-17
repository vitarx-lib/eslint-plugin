/**
 * jsx-boolean-value 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-boolean-value.js"

const ruleTester = createRuleTester()

ruleTester.run("jsx-boolean-value", rule, {
  valid: [
    // 默认 "never" 模式：简写形式
    "const App = () => <input disabled />",
    // disabled={false} 不简写，正确
    "const App = () => <input disabled={false} />",
    // 非布尔属性不检查
    "const App = () => <input type='text' />",
    // 字符串属性值不检查
    "const App = () => <input value='hello' />",
    // 表达式属性值不检查
    "const App = () => <input value={someVar} />",
    // 多个属性混合
    "const App = () => <input disabled readonly={false} type='text' />"
  ],
  invalid: [
    // disabled={true} 应简写为 disabled
    {
      code: "const App = () => <input disabled={true} />",
      errors: [{ messageId: "booleanValue" }],
      output: "const App = () => <input disabled />"
    },
    // 多属性中包含 disabled={true}
    {
      code: "const App = () => <input type='text' disabled={true} />",
      errors: [{ messageId: "booleanValue" }],
      output: "const App = () => <input type='text' disabled />"
    },
    // 多个布尔属性都为 {true}
    {
      code: "const App = () => <input disabled={true} readonly={true} />",
      errors: [{ messageId: "booleanValue" }, { messageId: "booleanValue" }],
      output: "const App = () => <input disabled readonly />"
    }
  ]
})

// 测试 "always" 模式
ruleTester.run("jsx-boolean-value [always]", rule, {
  valid: [
    // "always" 模式：disabled={true} 正确
    {
      code: "const App = () => <input disabled={true} />",
      options: ["always"]
    },
    // disabled={false} 在 always 模式下也正确
    {
      code: "const App = () => <input disabled={false} />",
      options: ["always"]
    },
    // 非布尔属性不检查
    {
      code: "const App = () => <input type='text' />",
      options: ["always"]
    }
  ],
  invalid: [
    // "always" 模式：简写应改为 ={true}
    {
      code: "const App = () => <input disabled />",
      options: ["always"],
      errors: [{ messageId: "booleanValueAlways" }],
      output: "const App = () => <input disabled={true} />"
    },
    // 多属性中包含简写
    {
      code: "const App = () => <input type='text' disabled />",
      options: ["always"],
      errors: [{ messageId: "booleanValueAlways" }],
      output: "const App = () => <input type='text' disabled={true} />"
    },
    // always 模式：多个简写布尔属性都应改为 ={true}
    {
      code: "const App = () => <input disabled readonly />",
      options: ["always"],
      errors: [
        { messageId: "booleanValueAlways" },
        { messageId: "booleanValueAlways" }
      ],
      output: "const App = () => <input disabled={true} readonly={true} />"
    },
    // always 模式：多属性混合（含非布尔属性和简写布尔属性）
    {
      code: "const App = () => <input type='text' disabled readonly value='hi' />",
      options: ["always"],
      errors: [
        { messageId: "booleanValueAlways" },
        { messageId: "booleanValueAlways" }
      ],
      output: "const App = () => <input type='text' disabled={true} readonly={true} value='hi' />"
    }
  ]
})
