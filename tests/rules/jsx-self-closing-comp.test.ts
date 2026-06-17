/**
 * jsx-self-closing-comp 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-self-closing-comp.js"

const ruleTester = createRuleTester()

ruleTester.run("jsx-self-closing-comp", rule, {
  valid: [
    // 已自闭合的空元素
    "const App = () => <div />",
    // 有子内容的元素不处理
    "const App = () => <div>content</div>",
    // 有子元素（JSXElement）的不处理
    "const App = () => <div><span /></div>",
    // 有表达式子节点的不处理
    "const App = () => <div>{value}</div>",
    // 自闭合组件
    "const App = () => <MyComponent />",
    // 有子内容的组件
    "const App = () => <MyComponent>child</MyComponent>",
    // 带属性的空元素已自闭合
    "const App = () => <div className='foo' />",
    // 带属性的空组件已自闭合
    "const App = () => <MyComponent prop='value' />"
  ],
  invalid: [
    // 无子元素的 div 应自闭合
    {
      code: "const App = () => <div></div>",
      errors: [{ messageId: "selfCloseComp" }],
      output: "const App = () => <div />"
    },
    // 无子元素的组件应自闭合
    {
      code: "const App = () => <MyComponent></MyComponent>",
      errors: [{ messageId: "selfCloseComp" }],
      output: "const App = () => <MyComponent />"
    },
    // 带属性的无子元素应自闭合
    {
      code: "const App = () => <div className='foo'></div>",
      errors: [{ messageId: "selfCloseComp" }],
      output: "const App = () => <div className='foo' />"
    },
    // 带属性的无子组件应自闭合
    {
      code: "const App = () => <MyComponent prop='value'></MyComponent>",
      errors: [{ messageId: "selfCloseComp" }],
      output: "const App = () => <MyComponent prop='value' />"
    },
    // 仅包含空白文本的元素应自闭合
    {
      code: "const App = () => <div>   </div>",
      errors: [{ messageId: "selfCloseComp" }],
      output: "const App = () => <div />"
    },
    // 仅包含换行空白文本的元素应自闭合
    {
      code: "const App = () => <div>\n  \n</div>",
      errors: [{ messageId: "selfCloseComp" }],
      output: "const App = () => <div />"
    },
    // 多个属性的无子元素
    {
      code: "const App = () => <div id='a' className='b'></div>",
      errors: [{ messageId: "selfCloseComp" }],
      output: "const App = () => <div id='a' className='b' />"
    }
  ]
})
