/**
 * no-readonly-mutation 规则测试。
 */

import rule from '../../src/rules/no-readonly-mutation.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('no-readonly-mutation', rule, {
  valid: [
    // 仅访问不修改
    {
      code: `
        import { readonly } from 'vitarx'
        const state = readonly({ name: '张三' })
        const name = state.name
      `
    },
    // 修改普通 reactive 对象的属性
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive({ name: '张三' })
        state.name = '李四'
      `
    },
    // 非只读对象的属性修改
    {
      code: `
        const obj = { name: '张三' }
        obj.name = '李四'
      `
    },
    // shallowReadonly 仅访问
    {
      code: `
        import { shallowReadonly } from 'vitarx'
        const state = shallowReadonly({ name: '张三' })
        const name = state.name
      `
    },
    // shallowReadonly 嵌套属性修改合法（浅层只读，嵌套属性可变）
    {
      code: `
        import { shallowReadonly } from 'vitarx'
        const state = shallowReadonly({ nested: { name: '张三' } })
        state.nested.name = '李四'
      `
    },
    // shallowReadonly 深层嵌套属性修改合法
    {
      code: `
        import { shallowReadonly } from 'vitarx'
        const state = shallowReadonly({ a: { b: { c: 0 } } })
        state.a.b.c = 1
      `
    },
    // shallowReadonly 嵌套属性更新表达式合法
    {
      code: `
        import { shallowReadonly } from 'vitarx'
        const state = shallowReadonly({ nested: { count: 0 } })
        state.nested.count++
      `
    },
    // 命名空间导入 + 访问
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.readonly({ name: '张三' })
        const name = state.name
      `
    },
    // 修改非只读 vitarx 变量的属性
    {
      code: `
        import { ref } from 'vitarx'
        const state = ref({ name: '张三' })
        state.value.name = '李四'
      `
    },
    // 别名导入 + 仅访问（合法）
    {
      code: `
        import { readonly as ro } from 'vitarx'
        const s = ro({ name: '张三' })
        const n = s.name
      `
    },
    // 非 vitarx 同名函数不报告
    {
      code: `
        import { readonly } from 'other-lib'
        const s = readonly({})
        s.name = 'x'
      `
    }
  ],
  invalid: [
    // 修改 readonly 对象的属性
    {
      code: `
        import { readonly } from 'vitarx'
        const state = readonly({ name: '张三' })
        state.name = '李四'
      `,
      errors: [{ messageId: 'noReadonlyMutation', data: { api: 'readonly' } }]
    },
    // 修改 shallowReadonly 对象的属性
    {
      code: `
        import { shallowReadonly } from 'vitarx'
        const state = shallowReadonly({ name: '张三' })
        state.name = '李四'
      `,
      errors: [{ messageId: 'noReadonlyMutation', data: { api: 'shallowReadonly' } }]
    },
    // 更新 shallowReadonly 对象的根级属性（根级只读，应报错）
    {
      code: `
        import { shallowReadonly } from 'vitarx'
        const state = shallowReadonly({ count: 0 })
        state.count++
      `,
      errors: [{ messageId: 'noReadonlyMutation', data: { api: 'shallowReadonly' } }]
    },
    // 更新 readonly 对象的属性
    {
      code: `
        import { readonly } from 'vitarx'
        const state = readonly({ count: 0 })
        state.count++
      `,
      errors: [{ messageId: 'noReadonlyMutation', data: { api: 'readonly' } }]
    },
    // 命名空间导入 + 修改属性
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.readonly({ name: '张三' })
        state.name = '李四'
      `,
      errors: [{ messageId: 'noReadonlyMutation', data: { api: 'readonly' } }]
    },
    // 更新表达式的 -- 形式
    {
      code: `
        import { readonly } from 'vitarx'
        const state = readonly({ count: 0 })
        state.count--
      `,
      errors: [{ messageId: 'noReadonlyMutation', data: { api: 'readonly' } }]
    },
    // 修改 readonly 对象的嵌套属性
    {
      code: `
        import { readonly } from 'vitarx'
        const state = readonly({ nested: { name: '' } })
        state.nested.name = 'val'
      `,
      errors: [{ messageId: 'noReadonlyMutation', data: { api: 'readonly' } }]
    },
    // 修改 readonly 对象的多层嵌套属性
    {
      code: `
        import { readonly } from 'vitarx'
        const state = readonly({ a: { b: { c: 0 } } })
        state.a.b.c = 1
      `,
      errors: [{ messageId: 'noReadonlyMutation', data: { api: 'readonly' } }]
    }
  ]
})
