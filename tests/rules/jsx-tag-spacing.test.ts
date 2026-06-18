/**
 * jsx-tag-spacing 规则测试模块。
 */

import rule from '../../src/rules/jsx-tag-spacing.js'
import { createRuleTester } from '../test-utils.js'

const ruleTester = createRuleTester()

ruleTester.run('jsx-tag-spacing', rule, {
  valid: [
    // 默认 always：自闭合标签 /> 前有空格
    { code: `const el = <Comp />` },
    // 默认 always：带属性的自闭合标签
    { code: `const el = <Comp prop={1} />` },
    // 默认 always：非自闭合标签不检查
    { code: `const el = <Comp></Comp>` },
    // 默认 always：换行后的自闭合标签（含空白）
    { code: 'const el = <Comp\n/>' },
    // 默认 always：多个属性
    { code: `const el = <Comp prop1={1} prop2={2} />` },
    // beforeSelfClosing: allow — 不检查
    { code: `const el = <Comp/>`, options: [{ beforeSelfClosing: 'allow' }] },
    { code: `const el = <Comp />`, options: [{ beforeSelfClosing: 'allow' }] },
    // beforeSelfClosing: never — 不应有空格
    { code: `const el = <Comp/>`, options: [{ beforeSelfClosing: 'never' }] },
    { code: `const el = <Comp prop={1}/>`, options: [{ beforeSelfClosing: 'never' }] },
    // 原生 HTML 元素
    { code: `const el = <div />` },
    { code: `const el = <input type="text" />` }
  ],
  invalid: [
    // 默认 always：缺少空格
    {
      code: `const el = <Comp/>`,
      output: `const el = <Comp />`,
      errors: [{ messageId: 'beforeSelfClosing' }]
    },
    // 默认 always：带属性时缺少空格
    {
      code: `const el = <Comp prop={1}/>`,
      output: `const el = <Comp prop={1} />`,
      errors: [{ messageId: 'beforeSelfClosing' }]
    },
    // 默认 always：单字母标签缺少空格
    {
      code: `const el = <a/>`,
      output: `const el = <a />`,
      errors: [{ messageId: 'beforeSelfClosing' }]
    },
    // beforeSelfClosing: never — 有多余空格
    {
      code: `const el = <Comp />`,
      output: `const el = <Comp/>`,
      options: [{ beforeSelfClosing: 'never' }],
      errors: [{ messageId: 'beforeSelfClosing' }]
    },
    // beforeSelfClosing: never — 多个空格全部移除
    {
      code: `const el = <Comp  />`,
      output: `const el = <Comp/>`,
      options: [{ beforeSelfClosing: 'never' }],
      errors: [{ messageId: 'beforeSelfClosing' }]
    },
    // beforeSelfClosing: never — 带属性时移除空格
    {
      code: `const el = <Comp prop={1} />`,
      output: `const el = <Comp prop={1}/>`,
      options: [{ beforeSelfClosing: 'never' }],
      errors: [{ messageId: 'beforeSelfClosing' }]
    }
  ]
})
