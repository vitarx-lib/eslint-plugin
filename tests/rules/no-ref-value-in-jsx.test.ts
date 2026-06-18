/**
 * no-ref-value-in-jsx 规则测试模块。
 */

import rule from '../../src/rules/no-ref-value-in-jsx.js'
import { createRuleTester } from '../test-utils.js'

const ruleTester = createRuleTester()

ruleTester.run('no-ref-value-in-jsx', rule, {
  valid: [
    // ref 变量在 JSX 中直接使用，不使用 .value
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{count}</div>
      `
    },
    // shallowRef 变量在 JSX 中直接使用
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef(0)
        const el = <div>{state}</div>
      `
    },
    // computed 变量在 JSX 中直接使用
    {
      code: `
        import { ref, computed } from 'vitarx'
        const count = ref(0)
        const double = computed(() => count.value * 2)
        const el = <div>{double}</div>
      `
    },
    // toRefs 解构变量在 JSX 中直接使用
    {
      code: `
        import { reactive, toRefs } from 'vitarx'
        const state = reactive({ count: 0 })
        const { count } = toRefs(state)
        const el = <div>{count}</div>
      `
    },
    // 非 ref 变量的 .value 访问不报错（普通对象）
    {
      code: `
        const obj = { value: 1 }
        const el = <div>{obj.value}</div>
      `
    },
    // ref.value 在普通 JS 代码中（非 JSX）不报错
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        function add() {
          count.value++
        }
        const el = <div>{count}</div>
      `
    },
    // 计算属性访问 count["value"] 不报错（计算访问）
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{count["value"]}</div>
      `
    },
    // 非导入的 ref 函数创建的变量不报错
    {
      code: `
        function ref(val) { return { value: val } }
        const count = ref(0)
        const el = <div>{count.value}</div>
      `
    },
    // 复合表达式中非 ref 变量的 .value 访问不报错
    {
      code: `
        const obj = { value: 1 }
        const el = <div>{obj.value + 1}</div>
      `
    },
    // 别名导入 + 直接使用 ref（合法）
    {
      code: `
        import { ref as r } from 'vitarx'
        const c = r(0)
        const el = <div>{c}</div>
      `
    }
  ],
  invalid: [
    // ref 变量在 JSX 表达式中使用 .value
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{count.value}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // shallowRef 变量在 JSX 表达式中使用 .value
    {
      code: `
        import { shallowRef } from 'vitarx'
        const state = shallowRef(0)
        const el = <div>{state.value}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // computed 变量在 JSX 表达式中使用 .value
    {
      code: `
        import { ref, computed } from 'vitarx'
        const count = ref(0)
        const double = computed(() => count.value * 2)
        const el = <div>{double.value}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // toRefs 解构变量在 JSX 表达式中使用 .value
    {
      code: `
        import { reactive, toRefs } from 'vitarx'
        const state = reactive({ count: 0 })
        const { count } = toRefs(state)
        const el = <div>{count.value}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在 JSX 属性值表达式中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div title={count.value} />
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在二元表达式中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{count.value + 1}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在方法调用中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{count.value.toString()}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 作为函数参数
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{fn(count.value)}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // 别名导入 + ref.value 在 JSX 中
    {
      code: `
        import { ref as r } from 'vitarx'
        const c = r(0)
        const el = <div>{c.value}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在逻辑表达式中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{count.value || 0}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在条件表达式中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const cond = true
        const el = <div>{cond ? count.value : 0}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在一元表达式中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{!count.value}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在模板字符串中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{\`\${count.value}\`}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在数组表达式中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const el = <div>{[count.value, 1]}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    },
    // ref.value 在计算属性访问中
    {
      code: `
        import { ref } from 'vitarx'
        const count = ref(0)
        const obj = { 0: 'a' }
        const el = <div>{obj[count.value]}</div>
      `,
      errors: [{ messageId: 'noValueInJsx' }]
    }
  ]
})
