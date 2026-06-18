/**
 * jsx-one-expression-per-line 规则测试模块。
 */

import rule from '../../src/rules/jsx-one-expression-per-line.js'
import { createRuleTester } from '../test-utils.js'

const ruleTester = createRuleTester()

ruleTester.run('jsx-one-expression-per-line', rule, {
  valid: [
    // 默认 non-jsx：单个子元素
    { code: `const el = <div><span>text</span></div>` },
    // 默认 non-jsx：每个 JSX 元素独占一行
    {
      code: `const el = <div>
  <span>text</span>
  <span>text2</span>
</div>`
    },
    // 默认 non-jsx：文本与变量表达式同行（变量为非字面量，但文本不独占）
    { code: `const el = <div>text {variable}</div>` },
    // 默认 non-jsx：字符串字面量可同行
    { code: `const el = <div>{"text"}{"text2"}</div>` },
    // 默认 non-jsx：数字字面量可同行
    { code: `const el = <div>{1}{2}</div>` },
    // 默认 non-jsx：无子元素
    { code: `const el = <div />` },
    // 默认 non-jsx：纯文本子元素
    { code: `const el = <div>just text</div>` },
    // allow=always：多个 JSX 元素同行不报告
    {
      code: `const el = <div><span>text</span><span>text2</span></div>`,
      options: [{ allow: 'always' }]
    },
    // allow=never：每个子元素独占一行
    {
      code: `const el = <div>
  <span>text</span>
  <span>text2</span>
</div>`,
      options: [{ allow: 'never' }]
    },
    // JSXFragment 内子元素同行不报错（规则不检查 Fragment）
    { code: `const el = <><span>text</span><span>text2</span></>` },
    // JSXFragment 内多个 JSX 元素同行不报错
    { code: `const el = <><span /><span /><span /></>` },
    // JSXFragment 内文本与 JSX 元素同行不报错
    { code: `const el = <>text <span /></>` },
    // JSXFragment 内字符串字面量同行不报错（allow=never）
    {
      code: `const el = <>{"a"}{"b"}</>`,
      options: [{ allow: 'never' }]
    }
  ],
  invalid: [
    // 默认 non-jsx：两个 JSX 元素在同一行
    {
      code: `const el = <div><span>text</span><span>text2</span></div>`,
      errors: [{ messageId: 'oneExpressionPerLine' }]
    },
    // 默认 non-jsx：JSX 元素与非字面量表达式同行
    {
      code: `const el = <div><span />{variable}</div>`,
      errors: [{ messageId: 'oneExpressionPerLine' }]
    },
    // 默认 non-jsx：三个 JSX 元素同行，报告两次
    {
      code: `const el = <div><span /><span /><span /></div>`,
      errors: [{ messageId: 'oneExpressionPerLine' }, { messageId: 'oneExpressionPerLine' }]
    },
    // allow=never：文本与 JSX 元素同行
    {
      code: `const el = <div>text <span /></div>`,
      options: [{ allow: 'never' }],
      errors: [{ messageId: 'oneExpressionPerLine' }]
    },
    // allow=never：两个字符串字面量同行
    {
      code: `const el = <div>{"a"}{"b"}</div>`,
      options: [{ allow: 'never' }],
      errors: [{ messageId: 'oneExpressionPerLine' }]
    },
    // allow=never：两个 JSX 元素同行
    {
      code: `const el = <div><span /><span /></div>`,
      options: [{ allow: 'never' }],
      errors: [{ messageId: 'oneExpressionPerLine' }]
    }
  ]
})
