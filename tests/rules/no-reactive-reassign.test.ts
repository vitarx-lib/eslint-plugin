/**
 * no-reactive-reassign 规则测试。
 */

import rule from '../../src/rules/no-reactive-reassign.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('no-reactive-reassign', rule, {
  valid: [
    // 修改属性是合法的
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive({ name: '张三' })
        state.name = '李四'
      `
    },
    // ref 变量赋值 .value 是合法的
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        count.value = 1
      `
    },
    // 非 vitarx 变量赋值
    {
      code: `
        let x = 1
        x = 2
      `
    },
    // shallowReactive 修改属性
    {
      code: `
        import { shallowReactive } from 'vitarx'
        const state = shallowReactive({ name: '张三' })
        state.name = '李四'
      `
    },
    // 命名空间导入 + 属性修改
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.reactive({ name: '张三' })
        state.name = '李四'
      `
    },
    // 对非 reactive 的 vitarx 变量赋值
    {
      code: `
        import { computed } from 'vitarx'
        let c = computed(() => 1)
        c = computed(() => 2)
      `
    },
    // 别名导入 + 修改属性（合法）
    {
      code: `
        import { reactive as r } from 'vitarx'
        const s = r({ name: '张三' })
        s.name = '李四'
      `
    },
    // 非 vitarx 同名函数不报告
    {
      code: `
        import { reactive } from 'other-lib'
        let s = reactive({})
        s = {}
      `
    }
  ],
  invalid: [
    // 对 reactive 变量整体赋值
    {
      code: `
        import { reactive } from 'vitarx'
        let state = reactive({ name: '张三' })
        state = { name: '李四' }
      `,
      errors: [{ messageId: 'noReassign', data: { api: 'reactive' } }]
    },
    // 对 shallowReactive 变量整体赋值
    {
      code: `
        import { shallowReactive } from 'vitarx'
        let state = shallowReactive({ name: '张三' })
        state = { name: '李四' }
      `,
      errors: [{ messageId: 'noReassign', data: { api: 'shallowReactive' } }]
    },
    // 命名空间导入 + 整体赋值
    {
      code: `
        import * as vx from 'vitarx'
        let state = vx.reactive({ name: '张三' })
        state = { name: '李四' }
      `,
      errors: [{ messageId: 'noReassign', data: { api: 'reactive' } }]
    },
    // 赋值为另一个 reactive 对象也会丢失原代理
    {
      code: `
        import { reactive } from 'vitarx'
        let state = reactive({ name: '张三' })
        state = reactive({ name: '李四' })
      `,
      errors: [{ messageId: 'noReassign', data: { api: 'reactive' } }]
    },
    // 别名导入 + 整体赋值
    {
      code: `
        import { reactive as r } from 'vitarx'
        let s = r({})
        s = {}
      `,
      errors: [{ messageId: 'noReassign', data: { api: 'reactive' } }]
    }
  ]
})
