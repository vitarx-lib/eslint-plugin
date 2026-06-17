/**
 * jsx-props-no-multi-spaces 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-props-no-multi-spaces.js"

const ruleTester = createRuleTester()

ruleTester.run("jsx-props-no-multi-spaces", rule, {
  valid: [
    // 单个空格分隔属性
    "const App = () => <Comp prop1={1} prop2={2} />",
    // 单属性元素
    "const App = () => <Comp prop1={1} />",
    // 无属性元素
    "const App = () => <div />",
    // 多个属性用单个空格分隔
    "const App = () => <Comp a={1} b={2} c={3} />",
    // 原生元素多属性
    "const App = () => <input type='text' id='a' />",
    // 多行属性（换行+缩进不应被误报为多余空格）
    `
const App = () => (
  <Comp
    prop1={1}
    prop2={2}
  />
)
    `,
    // 多行属性含缩进对齐
    `
const App = () => (
  <Comp prop1={1}
    prop2={2}
    prop3={3} />
)
    `
  ],
  invalid: [
    // 标签名后多个空格
    {
      code: "const App = () => <Comp  prop1={1} />",
      errors: [{ messageId: "noMultiSpaces" }],
      output: "const App = () => <Comp prop1={1} />"
    },
    // 属性间多个空格
    {
      code: "const App = () => <Comp prop1={1}   prop2={2} />",
      errors: [{ messageId: "noMultiSpaces" }],
      output: "const App = () => <Comp prop1={1} prop2={2} />"
    },
    // 多处多余空格
    {
      code: "const App = () => <Comp  a={1}   b={2}  c={3} />",
      errors: [
        { messageId: "noMultiSpaces" },
        { messageId: "noMultiSpaces" },
        { messageId: "noMultiSpaces" }
      ],
      output: "const App = () => <Comp a={1} b={2} c={3} />"
    },
    // 原生元素属性间多余空格
    {
      code: "const App = () => <input type='text'   id='a' />",
      errors: [{ messageId: "noMultiSpaces" }],
      output: "const App = () => <input type='text' id='a' />"
    },
    // Tab 字符作为多余空格
    {
      code: "const App = () => <Comp\t\tfoo={1} />",
      errors: [{ messageId: "noMultiSpaces" }],
      output: "const App = () => <Comp foo={1} />"
    },
    // spread 属性前多余空格
    {
      code: "const App = () => <Comp  {...props} a={1} />",
      errors: [{ messageId: "noMultiSpaces" }],
      output: "const App = () => <Comp {...props} a={1} />"
    },
    // spread 属性后多余空格
    {
      code: "const App = () => <Comp {...props}  a={1} />",
      errors: [{ messageId: "noMultiSpaces" }],
      output: "const App = () => <Comp {...props} a={1} />"
    },
    // spread 属性前后均有多余空格
    {
      code: "const App = () => <Comp  {...props}  a={1} />",
      errors: [
        { messageId: "noMultiSpaces" },
        { messageId: "noMultiSpaces" }
      ],
      output: "const App = () => <Comp {...props} a={1} />"
    }
  ]
})
