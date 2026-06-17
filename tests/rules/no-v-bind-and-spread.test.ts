/**
 * no-v-bind-and-spread 规则测试模块。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/no-v-bind-and-spread.js"

const ruleTester = createRuleTester()

ruleTester.run("no-v-bind-and-spread", rule, {
  valid: [
    // 只使用 v-bind
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={attrs} />
      `
    },
    // 只使用 spread
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input {...attrs} />
      `
    },
    // 使用多个 spread
    {
      code: `
        const attrs = { id: 'a' }
        const other = { class: 'b' }
        const el = <input {...attrs} {...other} />
      `
    },
    // 普通属性和 v-bind 共存
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input type="text" v-bind={attrs} />
      `
    },
    // 普通属性和 spread 共存
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input type="text" {...attrs} />
      `
    },
    // 不使用 v-bind 也不使用 spread
    {
      code: `
        const el = <input type="text" id="a" />
      `
    },
    // 组件上只使用 v-bind
    {
      code: `
        const attrs = { id: 'a' }
        const el = <MyComp v-bind={attrs} />
      `
    }
  ],
  invalid: [
    // 同时使用 v-bind 和 spread
    {
      code: `
        const attrs = { id: 'a' }
        const other = { class: 'b' }
        const el = <input v-bind={attrs} {...other} />
      `,
      errors: [{ messageId: "noVBindAndSpread" }]
    },
    // spread 在前，v-bind 在后
    {
      code: `
        const attrs = { id: 'a' }
        const other = { class: 'b' }
        const el = <input {...other} v-bind={attrs} />
      `,
      errors: [{ messageId: "noVBindAndSpread" }]
    },
    // 组件上同时使用
    {
      code: `
        const attrs = { id: 'a' }
        const other = { class: 'b' }
        const el = <MyComp v-bind={attrs} {...other} />
      `,
      errors: [{ messageId: "noVBindAndSpread" }]
    },
    // 混合普通属性、v-bind、spread
    {
      code: `
        const attrs = { id: 'a' }
        const other = { class: 'b' }
        const el = <input type="text" v-bind={attrs} {...other} />
      `,
      errors: [{ messageId: "noVBindAndSpread" }]
    }
  ]
})
