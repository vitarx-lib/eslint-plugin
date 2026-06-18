/**
 * jsx-indent-props 规则测试模块。
 */

import rule from '../../src/rules/jsx-indent-props.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('jsx-indent-props', rule, {
  valid: [
    // 单行属性
    {
      code: `const el = <Comp prop1={1} prop2={2} />`
    },
    // 多行属性正确缩进（2 空格）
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
    // 4 空格缩进配置
    {
      code: `
const el = (
    <Comp
        prop1={1}
        prop2={2}
    />
)
      `,
      options: [4]
    },
    // 对象形式配置
    {
      code: `
const el = (
  <Comp
    prop1={1}
    prop2={2}
  />
)
      `,
      options: [{ indentMode: 2 }]
    },
    // 第一个属性与开始标签同行，后续属性正确缩进
    {
      code: `
const el = (
  <Comp prop1={1}
    prop2={2}
  />
)
      `
    },
    // 包含 spread 属性
    {
      code: `
const el = (
  <Comp
    {...props}
    prop1={1}
  />
)
      `
    },
    // 无属性
    {
      code: `const el = <Comp />`
    }
  ],
  invalid: [
    // 属性缩进过多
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
      errors: [{ messageId: 'wrongIndent' }]
    },
    // 属性缩进过少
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
      errors: [{ messageId: 'wrongIndent' }]
    },
    // 4 空格配置但使用 2 空格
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
      options: [4],
      errors: [{ messageId: 'wrongIndent' }]
    },
    // 第一个属性与开始标签同行，后续属性缩进错误
    {
      code: `
const el = (
  <Comp prop1={1}
    prop2={2}
        prop3={3}
  />
)
      `,
      output: `
const el = (
  <Comp prop1={1}
    prop2={2}
    prop3={3}
  />
)
      `,
      errors: [{ messageId: 'wrongIndent' }]
    },
    // 顶层无缩进
    {
      code: `
<Comp
  prop1={1}
    prop2={2}
/>
      `,
      output: `
<Comp
  prop1={1}
  prop2={2}
/>
      `,
      errors: [{ messageId: 'wrongIndent' }]
    },
    // spread 属性缩进错误
    {
      code: `
const el = (
  <Comp
      {...props}
    prop1={1}
  />
)
      `,
      output: `
const el = (
  <Comp
    {...props}
    prop1={1}
  />
)
      `,
      errors: [{ messageId: 'wrongIndent' }]
    }
  ]
})
