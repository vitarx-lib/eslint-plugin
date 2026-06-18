/**
 * jsx-closing-bracket-location 规则测试模块。
 */

import rule from '../../src/rules/jsx-closing-bracket-location.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('jsx-closing-bracket-location', rule, {
  valid: [
    // 单行标签（非自闭合）
    {
      code: `const el = <Comp prop={1}>content</Comp>`
    },
    // 单行自闭合标签
    {
      code: `const el = <Comp prop={1} />`
    },
    // 单行无属性标签
    {
      code: `const el = <Comp>content</Comp>`
    },
    // 多行属性，闭合括号与开始标签对齐
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  >
    content
  </Comp>
)
      `
    },
    // 多行属性，自闭合标签对齐
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  />
)
      `
    },
    // 无属性的多行标签（不检查）
    {
      code: `
const el = (
  <Comp>
    content
  </Comp>
)
      `
    },
    // 使用字符串选项 "line-aligned"
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  />
)
      `,
      options: ['line-aligned']
    },
    // 使用对象选项 { location: "line-aligned" }
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  />
)
      `,
      options: [{ location: 'line-aligned' }]
    },
    // tag-aligned：闭合括号与开始标签 < 对齐（新行）
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  >
    content
  </Comp>
)
      `,
      options: ['tag-aligned']
    },
    // tag-aligned 自闭合标签
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  />
)
      `,
      options: ['tag-aligned']
    },
    // after-props：闭合括号紧跟最后一个属性
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2} />
)
      `,
      options: ['after-props']
    },
    // props-aligned：闭合括号与第一个属性对齐（在新行）
    {
      code: `
const el = (
  <Comp
    foo={1}
    bar={2}
    />
)
      `,
      options: ['props-aligned']
    },
    // props-aligned 对象形式：闭合括号与第一个属性对齐
    {
      code: `
const el = (
  <Comp
    foo={1}
    bar={2}
    />
)
      `,
      options: [{ location: 'props-aligned' }]
    },
    // props-aligned 非自闭合标签：闭合括号与第一个属性对齐
    {
      code: `
const el = (
  <Comp
    foo={1}
    bar={2}
    >
    content
  </Comp>
)
      `,
      options: ['props-aligned']
    }
  ],
  invalid: [
    // 闭合括号缩进过多
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
    >
    content
  </Comp>
)
      `,
      output: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  >
    content
  </Comp>
)
      `,
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // 闭合括号在属性行（应换行）
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2} >
    content
  </Comp>
)
      `,
      output: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  >
    content
  </Comp>
)
      `,
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // 自闭合标签闭合括号缩进不对
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
    />
)
      `,
      output: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  />
)
      `,
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // 自闭合标签闭合括号在属性行
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2} />
)
      `,
      output: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  />
)
      `,
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // 顶层无缩进的情况
    {
      code: `
<Comp
  prop1={1}
  prop2={2}
  >
  content
</Comp>
      `,
      output: `
<Comp
  prop1={1}
  prop2={2}
>
  content
</Comp>
      `,
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // tag-aligned：闭合括号在属性行（应换行与 < 对齐）
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2} >
    content
  </Comp>
)
      `,
      output: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  >
    content
  </Comp>
)
      `,
      options: ['tag-aligned'],
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // tag-aligned：闭合括号缩进与 < 不一致
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
    >
    content
  </Comp>
)
      `,
      output: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  >
    content
  </Comp>
)
      `,
      options: ['tag-aligned'],
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // 含注释时不提供 fix（避免删除注释）
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
    /* comment */ >
    content
  </Comp>
)
      `,
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // props-aligned：闭合括号不在 props 对齐位置（缩进过少）
    {
      code: `
const el = (
  <Comp
    foo={1}
    bar={2}
/>
)
      `,
      output: `
const el = (
  <Comp
    foo={1}
    bar={2}
    />
)
      `,
      options: ['props-aligned'],
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // props-aligned：闭合括号在属性行（应换行与第一个属性对齐）
    {
      code: `
const el = (
  <Comp
    foo={1}
    bar={2} />
)
      `,
      output: `
const el = (
  <Comp
    foo={1}
    bar={2}
    />
)
      `,
      options: ['props-aligned'],
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // props-aligned：闭合括号缩进过多
    {
      code: `
const el = (
  <Comp
    foo={1}
    bar={2}
      />
)
      `,
      output: `
const el = (
  <Comp
    foo={1}
    bar={2}
    />
)
      `,
      options: ['props-aligned'],
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // after-props：闭合括号在新行而非紧跟最后一个属性
    {
      code: `
const el = (
  <Comp
    foo={1}
    bar={2}
  />
)
      `,
      output: `
const el = (
  <Comp
    foo={1}
    bar={2} />
)
      `,
      options: ['after-props'],
      errors: [{ messageId: 'closingBracketLocation' }]
    },
    // after-props：闭合括号缩进过多（应紧跟最后一个属性）
    {
      code: `
const el = (
  <Comp
    foo={1}
    bar={2}
    />
)
      `,
      output: `
const el = (
  <Comp
    foo={1}
    bar={2} />
)
      `,
      options: ['after-props'],
      errors: [{ messageId: 'closingBracketLocation' }]
    }
  ]
})
