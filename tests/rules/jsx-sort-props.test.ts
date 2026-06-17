/**
 * jsx-sort-props 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/jsx-sort-props.js"

createRuleTester().run("jsx-sort-props", rule, {
  valid: [
    // 已按字母序排列
    {
      code: `const el = <Comp a={1} b={2} c={3} />`
    },
    // 单属性
    {
      code: `const el = <Comp a={1} />`
    },
    // 无属性
    {
      code: `const el = <Comp />`
    },
    // 大小写混合（ignoreCase 默认 true）
    {
      code: `const el = <Comp A={1} b={2} c={3} />`
    },
    // 包含 spread 属性（spread 被跳过，只检查 a 和 b）
    {
      code: `const el = <Comp {...props} a={1} b={2} />`
    },
    // reservedFirst：保留属性在前
    {
      code: `const el = <Comp key={1} ref={2} a={3} b={4} />`,
      options: [{ reservedFirst: true }]
    },
    // noSortAlphabetically：禁用排序
    {
      code: `const el = <Comp z={1} a={2} b={3} />`,
      options: [{ noSortAlphabetically: true }]
    },
    // ignoreCase: false，严格大小写排序（大写在前）
    {
      code: `const el = <Comp A={1} B={2} a={3} b={4} />`,
      options: [{ ignoreCase: false }]
    },
    // 多行属性已排序
    {
      code: `
const el = (
  <Comp
    a={1}
    b={2}
    c={3}
  />
)
      `
    },
    // JSXNamespacedName 属性与其他属性按字母序排列（namespace:name 形式参与比较）
    {
      code: `const el = <Comp a={1} c={2} ns:b={3} />`
    },
    // 单个 JSXNamespacedName 属性不触发排序检查
    {
      code: `const el = <Comp ns:attr={1} />`
    }
  ],
  invalid: [
    // 基本未排序
    {
      code: `const el = <Comp z={1} a={2} b={3} />`,
      output: `const el = <Comp a={2} b={3} z={1} />`,
      errors: [{ messageId: "sortProps" }]
    },
    // 两个属性未排序
    {
      code: `const el = <Comp b={1} a={2} />`,
      output: `const el = <Comp a={2} b={1} />`,
      errors: [{ messageId: "sortProps" }]
    },
    // 多行属性未排序
    {
      code: `
const el = (
  <Comp
    z={1}
    a={2}
    b={3}
  />
)
      `,
      output: `
const el = (
  <Comp
    a={2}
    b={3}
    z={1}
  />
)
      `,
      errors: [{ messageId: "sortProps" }]
    },
    // 包含 spread 属性的未排序（不提供 fix，因排序会改变运行时覆盖语义）
    {
      code: `const el = <Comp {...props} z={1} a={2} />`,
      errors: [{ messageId: "sortProps" }]
    },
    // spread 属性位于中间时不提供 fix
    {
      code: `const el = <Comp z={1} {...props} a={2} />`,
      errors: [{ messageId: "sortProps" }]
    },
    // spread 属性位于末尾时不提供 fix
    {
      code: `const el = <Comp z={1} a={2} {...props} />`,
      errors: [{ messageId: "sortProps" }]
    },
    // reservedFirst：保留属性未在前
    {
      code: `const el = <Comp a={1} key={2} b={3} />`,
      output: `const el = <Comp key={2} a={1} b={3} />`,
      options: [{ reservedFirst: true }],
      errors: [{ messageId: "sortProps" }]
    },
    // ignoreCase: false，大小写未排序
    {
      code: `const el = <Comp a={1} A={2} />`,
      output: `const el = <Comp A={2} a={1} />`,
      options: [{ ignoreCase: false }],
      errors: [{ messageId: "sortProps" }]
    },
    // 多个属性部分未排序
    {
      code: `const el = <Comp a={1} c={2} b={3} d={4} />`,
      output: `const el = <Comp a={1} b={3} c={2} d={4} />`,
      errors: [{ messageId: "sortProps" }]
    },
    // reservedFirst：保留属性间未按字母序（ref 排在 key 前面）
    {
      code: `const el = <Comp ref={2} key={1} a={3} />`,
      output: `const el = <Comp key={1} ref={2} a={3} />`,
      options: [{ reservedFirst: true }],
      errors: [{ messageId: "sortProps" }]
    },
    // reservedFirst：保留属性未在前且保留属性间未排序
    {
      code: `const el = <Comp a={3} ref={2} key={1} />`,
      output: `const el = <Comp key={1} ref={2} a={3} />`,
      options: [{ reservedFirst: true }],
      errors: [{ messageId: "sortProps" }]
    }
  ]
})
