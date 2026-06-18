/**
 * jsx-closing-tag-location 规则测试模块。
 */

import rule from '../../src/rules/jsx-closing-tag-location.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('jsx-closing-tag-location', rule, {
  valid: [
    // 单行元素
    {
      code: `const el = <Comp>content</Comp>`
    },
    // 多行元素，闭合标签对齐
    {
      code: `
const el = (
  <Comp>
    content
  </Comp>
)
      `
    },
    // 嵌套元素，各层闭合标签对齐
    {
      code: `
const el = (
  <div>
    <span>text</span>
  </div>
)
      `
    },
    // 自闭合元素（无闭合标签，不检查）
    {
      code: `const el = <Comp prop={1} />`
    },
    // 顶层无缩进
    {
      code: `
<div>
  content
</div>
      `
    },
    // JSXFragment 闭合标签不对齐不报错（规则不检查 Fragment）
    {
      code: `
const el = (
  <>
    content
    </>
)
      `
    },
    // JSXFragment 单行不报错
    {
      code: `const el = <>content</>`
    },
    // JSXFragment 多行正确对齐
    {
      code: `
const el = (
  <>
    content
  </>
)
      `
    }
  ],
  invalid: [
    // 闭合标签缩进过多
    {
      code: `
const el = (
  <Comp>
    content
    </Comp>
)
      `,
      output: `
const el = (
  <Comp>
    content
  </Comp>
)
      `,
      errors: [{ messageId: 'closingTagLocation' }]
    },
    // 闭合标签缩进过少
    {
      code: `
const el = (
    <Comp>
      content
  </Comp>
)
      `,
      output: `
const el = (
    <Comp>
      content
    </Comp>
)
      `,
      errors: [{ messageId: 'closingTagLocation' }]
    },
    // 顶层无缩进的情况
    {
      code: `
<div>
  content
  </div>
      `,
      output: `
<div>
  content
</div>
      `,
      errors: [{ messageId: 'closingTagLocation' }]
    },
    // 嵌套元素中闭合标签不对齐
    {
      code: `
const el = (
  <div>
    <span>text</span>
      </div>
)
      `,
      output: `
const el = (
  <div>
    <span>text</span>
  </div>
)
      `,
      errors: [{ messageId: 'closingTagLocation' }]
    }
  ]
})
