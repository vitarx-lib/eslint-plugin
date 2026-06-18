/**
 * prefer-ref-for-primitive 规则测试。
 */

import rule from '../../src/rules/prefer-ref-for-primitive.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('prefer-ref-for-primitive', rule, {
  valid: [
    // 传入对象
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive({ name: '张三' })
      `
    },
    // 传入数组
    {
      code: `
        import { reactive } from 'vitarx'
        const list = reactive([1, 2, 3])
      `
    },
    // 使用 ref 处理基本类型
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
      `
    },
    // 无参数时不检测
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive()
      `
    },
    // 传入变量（无法静态确定类型）
    {
      code: `
        import { reactive } from 'vitarx'
        const obj = { name: '张三' }
        const state = reactive(obj)
      `
    },
    // 命名空间导入 + 对象
    {
      code: `
        import * as vx from 'vitarx'
        const state = vx.reactive({ name: '张三' })
      `
    },
    // 非 vitarx 的 reactive 调用
    {
      code: `
        import { reactive } from 'other-lib'
        const state = reactive(123)
      `
    },
    // BigInt() 调用形式不是字面量，无法静态确定，不检测
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive(BigInt(123))
      `
    },
    // 别名导入 + 对象（合法）
    {
      code: `
        import { reactive as r } from 'vitarx'
        const state = r({ name: '张三' })
      `
    }
  ],
  invalid: [
    // 传入数字
    {
      code: `
        import { reactive } from 'vitarx'
        const count = reactive(123)
      `,
      errors: [{ messageId: 'preferRef' }]
    },
    // 传入字符串
    {
      code: `
        import { reactive } from 'vitarx'
        const name = reactive("hello")
      `,
      errors: [{ messageId: 'preferRef' }]
    },
    // 传入布尔值
    {
      code: `
        import { reactive } from 'vitarx'
        const flag = reactive(true)
      `,
      errors: [{ messageId: 'preferRef' }]
    },
    // 传入 null
    {
      code: `
        import { reactive } from 'vitarx'
        const state = reactive(null)
      `,
      errors: [{ messageId: 'preferRef' }]
    },
    // 传入模板字符串
    {
      code: `
        import { reactive } from 'vitarx'
        const name = reactive(\`hello\`)
      `,
      errors: [{ messageId: 'preferRef' }]
    },
    // 传入负数字面量
    {
      code: `
        import { reactive } from 'vitarx'
        const count = reactive(-1)
      `,
      errors: [{ messageId: 'preferRef' }]
    },
    // 传入 BigInt 字面量
    {
      code: `
        import { reactive } from 'vitarx'
        const big = reactive(1n)
      `,
      errors: [{ messageId: 'preferRef' }]
    },
    // 命名空间导入 + 基本类型
    {
      code: `
        import * as vx from 'vitarx'
        const count = vx.reactive(123)
      `,
      errors: [{ messageId: 'preferRef' }]
    },
    // 别名导入 + 基本类型
    {
      code: `
        import { reactive as r } from 'vitarx'
        r(123)
      `,
      errors: [{ messageId: 'preferRef' }]
    }
  ]
})
