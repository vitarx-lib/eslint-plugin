/**
 * no-reactive-destructure 规则测试。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/no-reactive-destructure.js"

createRuleTester().run("no-reactive-destructure", rule, {
  valid: [
    // 使用 toRefs 解构是正确的
    {
      code: `
        import { reactive, toRefs } from 'vitarx'
        const state = reactive({ name: '张三' })
        const { name } = toRefs(state)
      `
    },
    // 直接对 toRefs 调用结果解构
    {
      code: `
        import { reactive, toRefs } from 'vitarx'
        const { name } = toRefs(reactive({ name: '张三' }))
      `
    },
    // 不解构，直接使用变量
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive({ name: '张三' })
      `
    },
    // 解构非 vitarx 对象
    {
      code: `
        const obj = { name: '张三' }
        const { name } = obj
      `
    },
    // 解构 ref 变量（不在检测范围）
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const { value } = count
      `
    },
    // 命名空间导入 + toRefs
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.reactive({ name: '张三' })
        const { name } = vx.toRefs(state)
      `
    },
    // 数组解构不检测（只检测对象解构 ObjectPattern）
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive([1, 2, 3])
        const [a] = state
      `
    },
    // 别名导入 + toRefs 解构（合法）
    {
      code: `
        import { reactive as r, toRefs as tr } from 'vitarx'
        const s = r({})
        const { a } = tr(s)
      `
    },
    // 非 vitarx 同名函数不报告
    {
      code: `
        import { reactive } from 'other-lib'
        const { a } = reactive({})
      `
    }
  ],
  invalid: [
    // 直接调用 reactive 并解构
    {
      code: `
        import { reactive } from 'vitarx'
        const { name } = reactive({ name: '张三' })
      `,
      errors: [{ messageId: "noDestructure", data: { api: "reactive" } }]
    },
    // 直接调用 shallowReactive 并解构
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const { name } = shallowReactive({ name: '张三' })
      `,
      errors: [{ messageId: "noDestructure", data: { api: "shallowReactive" } }]
    },
    // 解构 reactive 变量
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive({ name: '张三' })
        const { name } = state
      `,
      errors: [{ messageId: "noDestructure", data: { api: "reactive" } }]
    },
    // 解构 shallowReactive 变量
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ name: '张三' })
        const { name } = state
      `,
      errors: [{ messageId: "noDestructure", data: { api: "shallowReactive" } }]
    },
    // 命名空间导入 + 直接调用解构
    {
      code: `
        import * as vx from 'vitarx'
        const { name } = vx.reactive({ name: '张三' })
      `,
      errors: [{ messageId: "noDestructure", data: { api: "reactive" } }]
    },
    // 别名导入 + 解构变量
    {
      code: `
        import { reactive as r } from 'vitarx'
        const s = r({})
        const { a } = s
      `,
      errors: [{ messageId: "noDestructure", data: { api: "reactive" } }]
    },
    // @vitarx/core 子包导入 + 直接调用解构
    {
      code: `
        import { reactive } from '@vitarx/core'
        const { a } = reactive({})
      `,
      errors: [{ messageId: "noDestructure", data: { api: "reactive" } }]
    }
  ]
})
