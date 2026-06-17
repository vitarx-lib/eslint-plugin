/**
 * no-shallow-reactive-nested-mutation 规则测试。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/no-shallow-reactive-nested-mutation.js"

createRuleTester().run("no-shallow-reactive-nested-mutation", rule, {
  valid: [
    // 修改根级属性是合法的
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ name: '张三' })
        state.name = '李四'
      `
    },
    // 普通 reactive 修改嵌套属性是合法的（深度响应式）
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive({ nested: { name: '张三' } })
        state.nested.name = '李四'
      `
    },
    // 仅访问不修改
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ nested: { name: '张三' } })
        const name = state.nested.name
      `
    },
    // 非 shallowReactive 变量的嵌套修改
    {
      code: `
        const obj = { nested: { name: '张三' } }
        obj.nested.name = '李四'
      `
    },
    // 命名空间导入 + 根级属性修改
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.shallowReactive({ name: '张三' })
        state.name = '李四'
      `
    },
    // 根级属性的自增（深度 = 1）
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ count: 0 })
        state.count++
      `
    },
    // 别名导入 + 根级属性修改（合法）
    {
      code: `
        import { shallowReactive as sr } from 'vitarx'
        const s = sr({ name: '张三' })
        s.name = '李四'
      `
    }
  ],
  invalid: [
    // 修改二层嵌套属性
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ nested: { name: '张三' } })
        state.nested.name = '李四'
      `,
      errors: [{ messageId: "noShallowReactiveNestedMutation" }]
    },
    // 修改三层嵌套属性
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ a: { b: { c: 1 } } })
        state.a.b.c = 2
      `,
      errors: [{ messageId: "noShallowReactiveNestedMutation" }]
    },
    // 更新嵌套属性
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ nested: { count: 0 } })
        state.nested.count++
      `,
      errors: [{ messageId: "noShallowReactiveNestedMutation" }]
    },
    // 命名空间导入 + 嵌套修改
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.shallowReactive({ nested: { name: '张三' } })
        state.nested.name = '李四'
      `,
      errors: [{ messageId: "noShallowReactiveNestedMutation" }]
    },
    // 更新表达式的 -- 形式
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ nested: { count: 0 } })
        state.nested.count--
      `,
      errors: [{ messageId: "noShallowReactiveNestedMutation" }]
    },
    // 别名导入 + 嵌套修改
    {
      code: `
        import { shallowReactive as sr } from 'vitarx'
        const s = sr({})
        s.nested.name = 'x'
      `,
      errors: [{ messageId: "noShallowReactiveNestedMutation" }]
    },
    // 计算属性访问的嵌套修改
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ nested: { name: '' } })
        state['nested'].name = 'x'
      `,
      errors: [{ messageId: "noShallowReactiveNestedMutation" }]
    }
  ]
})
