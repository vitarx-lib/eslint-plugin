/**
 * no-shallow-ref-mutation 规则测试。
 */

import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/no-shallow-ref-mutation.js"

createRuleTester().run("no-shallow-ref-mutation", rule, {
  valid: [
    // 替换整个 .value 是合法的
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ name: '张三' })
        state.value = { name: '李四' }
      `
    },
    // 普通 ref 修改属性是合法的（深度响应式）
    {
      code: `
        import { ref } from 'vitarx'
        const state = ref({ name: '张三' })
        state.value.name = '李四'
      `
    },
    // 仅访问不修改
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ name: '张三' })
        const name = state.value.name
      `
    },
    // 非 shallowRef 变量的属性修改
    {
      code: `
        const obj = { value: { name: '张三' } }
        obj.value.name = '李四'
      `
    },
    // 命名空间导入 + 替换 .value
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.shallowRef({ name: '张三' })
        state.value = { name: '李四' }
      `
    },
    // shallowRef.value 的计算属性访问（非修改）
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ count: 0 })
        const key = 'count'
        const val = state.value[key]
      `
    },
    // 别名导入 + 替换 .value（合法）
    {
      code: `
        import { shallowRef as sr } from 'vitarx'
        const s = sr({})
        s.value = {}
      `
    },
    // 非 vitarx 同名函数不报告
    {
      code: `
        import { shallowRef } from 'other-lib'
        const s = shallowRef({})
        s.value.name = 'x'
      `
    }
  ],
  invalid: [
    // 修改 shallowRef.value 的属性
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ name: '张三' })
        state.value.name = '李四'
      `,
      errors: [{ messageId: "noShallowRefMutation" }]
    },
    // 更新 shallowRef.value 的属性
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ count: 0 })
        state.value.count++
      `,
      errors: [{ messageId: "noShallowRefMutation" }]
    },
    // 命名空间导入 + 修改属性
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.shallowRef({ name: '张三' })
        state.value.name = '李四'
      `,
      errors: [{ messageId: "noShallowRefMutation" }]
    },
    // 更新表达式的 -- 形式
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ count: 0 })
        state.value.count--
      `,
      errors: [{ messageId: "noShallowRefMutation" }]
    },
    // 修改 shallowRef.value 的深层属性
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ a: { b: 0 } })
        state.value.a.b = val
      `,
      errors: [{ messageId: "noShallowRefMutation" }]
    },
    // 修改 shallowRef.value 的多层嵌套属性
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ nested: { name: '' } })
        state.value.nested.name = 'x'
      `,
      errors: [{ messageId: "noShallowRefMutation" }]
    },
    // 别名导入 + 修改属性
    {
      code: `
        import { shallowRef as sr } from 'vitarx'
        const s = sr({})
        s.value.name = 'x'
      `,
      errors: [{ messageId: "noShallowRefMutation" }]
    },
    // 计算属性访问 .value 后修改属性
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef({ name: '' })
        state["value"].name = 'x'
      `,
      errors: [{ messageId: "noShallowRefMutation" }]
    }
  ]
})
