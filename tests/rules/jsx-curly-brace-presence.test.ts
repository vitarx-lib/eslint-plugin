/**
 * jsx-curly-brace-presence 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-curly-brace-presence.js"

const ruleTester = createRuleTester()

ruleTester.run("jsx-curly-brace-presence", rule, {
  valid: [
    // 默认 never 模式：属性值无需花括号
    { code: `const el = <Comp prop="value" />` },
    // 默认 never 模式：变量表达式需要花括号
    { code: `const el = <Comp prop={variable} />` },
    // 默认 never 模式：子元素为变量
    { code: `const el = <Comp>{variable}</Comp>` },
    // 默认 never 模式：子元素为纯文本
    { code: `const el = <Comp>text</Comp>` },
    // 默认 never 模式：数字属性值无花括号（已是字符串形式）
    { code: `const el = <Comp prop="42" />` },
    // 默认 never 模式：布尔属性
    { code: `const el = <Comp disabled />` },
    // 默认 never 模式：成员表达式属性值
    { code: `const el = <Comp prop={obj.value} />` },
    // 默认 never 模式：调用表达式属性值
    { code: `const el = <Comp prop={fn()} />` },
    // 默认 never 模式：模板字符串属性值
    { code: "const el = <Comp prop={`text`} />" },
    // always 模式：属性值已用花括号包裹
    {
      code: `const el = <Comp prop={"value"} />`,
      options: [{ props: "always" }]
    },
    // always 模式：变量属性值
    {
      code: `const el = <Comp prop={variable} />`,
      options: [{ props: "always" }]
    },
    // always 模式：子元素已用花括号包裹
    {
      code: `const el = <Comp>{"text"}</Comp>`,
      options: [{ children: "always" }]
    },
    // always 模式：Fragment 中子元素已用花括号包裹
    {
      code: `const el = <>{"text"}</>`,
      options: [{ children: "always" }]
    },
    // never 模式：Fragment 中纯文本子元素（无花括号）
    {
      code: `const el = <>text</>`,
      options: [{ children: "never" }]
    },
    // always 模式：变量子元素
    {
      code: `const el = <Comp>{variable}</Comp>`,
      options: [{ children: "always" }]
    },
    // 混合配置：props never + children always
    {
      code: `const el = <Comp prop="value">{"text"}</Comp>`,
      options: [{ props: "never", children: "always" }]
    },
    // always 模式：纯空白 JSXText 应跳过（不报告）
    {
      code: `const el = <Comp>  </Comp>`,
      options: [{ children: "always" }]
    },
    // always 模式：多行纯空白 JSXText 应跳过
    {
      code: `const el = <Comp>
  </Comp>`,
      options: [{ children: "always" }]
    }
  ],
  invalid: [
    // never 模式：字符串字面量属性值的多余花括号
    {
      code: `const el = <Comp prop={"value"} />`,
      output: `const el = <Comp prop="value" />`,
      errors: [{ messageId: "unnecessaryCurly" }]
    },
    // never 模式：数字字面量属性值的多余花括号
    {
      code: `const el = <Comp prop={42} />`,
      output: `const el = <Comp prop="42" />`,
      errors: [{ messageId: "unnecessaryCurly" }]
    },
    // never 模式：含双引号的字符串属性值，改用单引号包裹
    {
      code: `const el = <Comp prop={'say "hi"'} />`,
      output: `const el = <Comp prop='say "hi"' />`,
      errors: [{ messageId: "unnecessaryCurly" }]
    },
    // never 模式：同时含单双引号时仅报告不修复
    {
      code: `const el = <Comp prop={"say \\"hi\\"'"} />`,
      errors: [{ messageId: "unnecessaryCurly" }]
    },
    // never 模式：子元素中数字字面量的多余花括号
    {
      code: `const el = <Comp>{42}</Comp>`,
      output: `const el = <Comp>42</Comp>`,
      errors: [{ messageId: "unnecessaryCurlyChild" }]
    },
    // never 模式：子元素中字符串字面量的多余花括号
    {
      code: `const el = <Comp>{"text"}</Comp>`,
      output: `const el = <Comp>text</Comp>`,
      errors: [{ messageId: "unnecessaryCurlyChild" }]
    },
    // never 模式：同时检测属性和子元素
    {
      code: `const el = <Comp prop={"value"}>{"text"}</Comp>`,
      output: `const el = <Comp prop="value">text</Comp>`,
      errors: [{ messageId: "unnecessaryCurly" }, { messageId: "unnecessaryCurlyChild" }]
    },
    // always 模式：字符串属性值缺少花括号
    {
      code: `const el = <Comp prop="value" />`,
      output: `const el = <Comp prop={"value"} />`,
      options: [{ props: "always" }],
      errors: [{ messageId: "missingCurly" }]
    },
    // always 模式：子元素文本缺少花括号
    {
      code: `const el = <Comp>text</Comp>`,
      output: `const el = <Comp>{"text"}</Comp>`,
      options: [{ children: "always" }],
      errors: [{ messageId: "missingCurlyChild" }]
    },
    // always 模式：多行子元素文本缺少花括号（换行需转义）
    {
      code: "const el = <Comp>line1\nline2</Comp>",
      output: 'const el = <Comp>{"line1\\nline2"}</Comp>',
      options: [{ children: "always" }],
      errors: [{ messageId: "missingCurlyChild" }]
    },
    // never 模式：Fragment 中字符串字面量子元素的多余花括号
    {
      code: `const el = <>{"text"}</>`,
      output: `const el = <>text</>`,
      options: [{ children: "never" }],
      errors: [{ messageId: "unnecessaryCurlyChild" }]
    },
    // never 模式：子元素字符串含 < 字符，无法安全修复（无 output）
    {
      code: `const el = <div>{"a<b"}</div>`,
      options: [{ children: "never" }],
      errors: [{ messageId: "unnecessaryCurlyChild" }]
    },
    // never 模式：子元素字符串含 { 字符，无法安全修复（无 output）
    {
      code: `const el = <div>{"a{b"}</div>`,
      options: [{ children: "never" }],
      errors: [{ messageId: "unnecessaryCurlyChild" }]
    }
  ]
})
