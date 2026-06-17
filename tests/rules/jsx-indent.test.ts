/**
 * jsx-indent 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-indent.js"

createRuleTester().run("jsx-indent", rule, {
  valid: [
    // 正确的 2 空格缩进
    {
      code: `
<div>
  <span>text</span>
</div>
      `
    },
    // 单行元素
    {
      code: `const el = <div><span>text</span></div>`
    },
    // 嵌套元素正确缩进
    {
      code: `
<div>
  <span>
    <p>text</p>
  </span>
</div>
      `
    },
    // Fragment 正确缩进
    {
      code: `
<>
  <div>text</div>
</>
      `
    },
    // 4 空格缩进配置
    {
      code: `
<div>
    <span>text</span>
</div>
      `,
      options: [4]
    },
    // 对象形式配置
    {
      code: `
<div>
    <span>text</span>
</div>
      `,
      options: [{ indentMode: 4 }]
    },
    // 带文本内容的正确缩进
    {
      code: `
<div>
  hello world
</div>
      `
    },
    // JSXExpressionContainer 子元素正确缩进
    {
      code: `
<div>
  {expression}
</div>
      `
    },
    // JSXFragment 子元素正确缩进
    {
      code: `
<div>
  <>
  </>
</div>
      `
    },
    // 空元素无子元素不检查
    {
      code: `const el = <div></div>`
    },
    // 空元素多行不检查
    {
      code: `
const el = <div></div>
      `
    }
  ],
  invalid: [
    // 缩进过多
    {
      code: `
<div>
  <span>text</span>
    <span>text2</span>
</div>
      `,
      output: `
<div>
  <span>text</span>
  <span>text2</span>
</div>
      `,
      errors: [{ messageId: "wrongIndent" }]
    },
    // 缩进过少
    {
      code: `
<div>
<span>text</span>
</div>
      `,
      output: `
<div>
  <span>text</span>
</div>
      `,
      errors: [{ messageId: "wrongIndent" }]
    },
    // 4 空格配置但使用 2 空格
    {
      code: `
<div>
  <span>text</span>
</div>
      `,
      output: `
<div>
    <span>text</span>
</div>
      `,
      options: [4],
      errors: [{ messageId: "wrongIndent" }]
    },
    // 嵌套元素缩进错误
    {
      code: `
<div>
  <span>
  <p>text</p>
  </span>
</div>
      `,
      output: `
<div>
  <span>
    <p>text</p>
  </span>
</div>
      `,
      errors: [{ messageId: "wrongIndent" }]
    },
    // 文本内容缩进错误
    {
      code: `
<div>
    hello world
</div>
      `,
      output: `
<div>
  hello world
</div>
      `,
      errors: [{ messageId: "wrongIndent" }]
    },
    // Fragment 中子元素缩进错误
    {
      code: `
<>
    <div>text</div>
</>
      `,
      output: `
<>
  <div>text</div>
</>
      `,
      errors: [{ messageId: "wrongIndent" }]
    },
    // JSXExpressionContainer 子元素缩进错误
    {
      code: `
<div>
    {expression}
</div>
      `,
      output: `
<div>
  {expression}
</div>
      `,
      errors: [{ messageId: "wrongIndent" }]
    },
    // JSXFragment 子元素缩进错误
    {
      code: `
<div>
    <>
    </>
</div>
      `,
      output: `
<div>
  <>
    </>
</div>
      `,
      errors: [{ messageId: "wrongIndent" }]
    },
    // 同一父元素下多个子元素部分缩进错误
    {
      code: `
<div>
  <span>a</span>
    <span>b</span>
  <span>c</span>
</div>
      `,
      output: `
<div>
  <span>a</span>
  <span>b</span>
  <span>c</span>
</div>
      `,
      errors: [{ messageId: "wrongIndent" }]
    },
    // 同一父元素下多个子元素全部缩进错误
    {
      code: `
<div>
    <span>a</span>
    <span>b</span>
</div>
      `,
      output: `
<div>
  <span>a</span>
  <span>b</span>
</div>
      `,
      errors: [
        { messageId: "wrongIndent" },
        { messageId: "wrongIndent" }
      ]
    }
  ]
})
