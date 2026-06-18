/**
 * valid-v-bind 规则测试模块。
 */

import rule from '../../src/rules/valid-v-bind.js'
import { createRuleTester } from '../test-utils.js'

const ruleTester = createRuleTester()

ruleTester.run('valid-v-bind', rule, {
  valid: [
    // 变量，无法确定类型
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={attrs} />
      `
    },
    // 函数调用，无法确定类型
    {
      code: `
        const el = <input v-bind={getAttrs()} />
      `
    },
    // 成员访问，无法确定类型
    {
      code: `
        const config = { attrs: {} }
        const el = <input v-bind={config.attrs} />
      `
    },
    // 数组形式，第二项是变量，无法确定类型
    {
      code: `
        const attrs = { id: 'a' }
        const excludeList = ['id']
        const el = <input v-bind={[attrs, excludeList]} />
      `
    },
    // 数组形式，第二项是数组字面量
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, ['id']]} />
      `
    },
    // 数组形式，只有一项
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs]} />
      `
    },
    // 数组形式，第二项是空数组
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, []]} />
      `
    },
    // 数组形式，第二项是成员访问
    {
      code: `
        const attrs = { id: 'a' }
        const config = { exclude: ['id'] }
        const el = <input v-bind={[attrs, config.exclude]} />
      `
    },
    // 数组形式，第二项是函数调用
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, getExclude()]} />
      `
    },
    // v-bind 没有值
    {
      code: `
        const el = <input v-bind />
      `
    },
    // 非 v-bind 属性不检查
    {
      code: `
        const el = <input type="text" />
      `
    },
    // 数组形式，第二项是 SpreadElement
    {
      code: `
        const attrs = { id: 'a' }
        const exclude = ['id']
        const el = <input v-bind={[attrs, ...exclude]} />
      `
    }
  ],
  invalid: [
    // 数字字面量
    {
      code: `
        const el = <input v-bind={123} />
      `,
      errors: [{ messageId: 'invalidVBind' }]
    },
    // 字符串字面量
    {
      code: `
        const el = <input v-bind={"string"} />
      `,
      errors: [{ messageId: 'invalidVBind' }]
    },
    // 布尔字面量
    {
      code: `
        const el = <input v-bind={true} />
      `,
      errors: [{ messageId: 'invalidVBind' }]
    },
    // null 字面量
    {
      code: `
        const el = <input v-bind={null} />
      `,
      errors: [{ messageId: 'invalidVBind' }]
    },
    // 直接字符串字面量（v-bind="string"）
    {
      code: `
        const el = <input v-bind="string" />
      `,
      errors: [{ messageId: 'invalidVBind' }]
    },
    // 数组形式，第二项是字符串字面量
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, "exclude"]} />
      `,
      errors: [{ messageId: 'invalidVBindExclude' }]
    },
    // 数组形式，第二项是数字字面量
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, 123]} />
      `,
      errors: [{ messageId: 'invalidVBindExclude' }]
    },
    // 数组形式，第二项是布尔字面量
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, true]} />
      `,
      errors: [{ messageId: 'invalidVBindExclude' }]
    },
    // 数组形式，第二项是 null 字面量
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, null]} />
      `,
      errors: [{ messageId: 'invalidVBindExclude' }]
    },
    // 数组形式，第二项是对象字面量（不是数组）
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, { key: 'val' }]} />
      `,
      errors: [{ messageId: 'invalidVBindExclude' }]
    },
    // 数组形式，第二项是模板字符串
    {
      code: `
        const attrs = { id: 'a' }
        const el = <input v-bind={[attrs, \`exclude\`]} />
      `,
      errors: [{ messageId: 'invalidVBindExclude' }]
    },
    // 模板字符串字面量
    {
      code: `
        const el = <input v-bind={\`str\`} />
      `,
      errors: [{ messageId: 'invalidVBind' }]
    },
    // 一元负号表达式（负数字面量）
    {
      code: `
        const el = <input v-bind={-1} />
      `,
      errors: [{ messageId: 'invalidVBind' }]
    }
  ]
})
