import rule from '../../src/rules/no-computed-side-effect.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('no-computed-side-effect', rule, {
  valid: [
    // 纯函数 computed
    `import { computed, ref } from 'vitarx'
    const count = ref(0)
    const double = computed(() => count.value * 2)`,

    // computed 中读取成员属性（无修改）
    `import { computed, reactive } from 'vitarx'
    const state = reactive({ count: 0 })
    const double = computed(() => state.count * 2)`,

    // computed 中局部变量赋值不报告
    `import { computed, ref } from 'vitarx'
    const count = ref(0)
    const double = computed(() => {
      let temp = 0
      temp = count.value
      return temp * 2
    })`,

    // computed 中嵌套函数内的副作用不报告
    `import { computed, reactive } from 'vitarx'
    const state = reactive({ count: 0 })
    const double = computed(() => {
      const handler = () => {
        state.count = 10
      }
      return state.count * 2
    })`,

    // 非 computed 中的副作用不报告
    `import { reactive } from 'vitarx'
    const state = reactive({ count: 0 })
    state.count = 10`,

    // 命名空间导入的纯 computed
    `import * as vx from 'vitarx'
    const count = vx.ref(0)
    const double = vx.computed(() => count.value * 2)`,

    // 别名导入的纯 computed
    `import { computed as c, ref as r } from 'vitarx'
    const count = r(0)
    const double = c(() => count.value * 2)`,

    // computed 中调用函数（非赋值）不报告
    `import { computed, ref } from 'vitarx'
    const count = ref(0)
    const double = computed(() => {
      console.log(count.value)
      return count.value * 2
    })`,

    // 非 vitarx 的 computed 不报告
    `import { computed } from 'other-lib'
    const obj = { prop: 0 }
    const c = computed(() => {
      obj.prop = 1
      return obj.prop
    })`,

    // 对象形式 computed 中嵌套函数内的副作用不报告
    `import { computed, reactive } from 'vitarx'
    const state = reactive({ count: 0 })
    const double = computed({
      get: () => {
        const handler = () => {
          state.count = 10
        }
        return state.count * 2
      }
    })`,

    // 对象形式 computed 的 set 中修改状态是合法的（赋值）
    `import { computed, reactive } from 'vitarx'
    const state = reactive({ count: 0 })
    const double = computed({
      get: () => state.count,
      set: (v) => { state.count = v }
    })`,

    // 对象形式 computed 的 set 中更新表达式也是合法的
    `import { computed, reactive } from 'vitarx'
    const state = reactive({ count: 0 })
    const double = computed({
      get: () => state.count,
      set: (v) => { state.count++ }
    })`,

    // 对象形式 computed 的 set 中复合赋值也是合法的
    `import { computed, reactive } from 'vitarx'
    const state = reactive({ count: 0 })
    const double = computed({
      get: () => state.count,
      set: (v) => { state.count += v }
    })`,

    // 别名导入 + 纯 computed（仅读取 reactive 属性）
    `import { computed as c, reactive as r } from 'vitarx'
    const s = r({ count: 0 })
    const d = c(() => s.count * 2)`
  ],
  invalid: [
    // computed 中自增成员属性
    {
      code: `import { computed, ref } from 'vitarx'
      const count = ref(0)
      const double = computed(() => {
        count.value++
        return count.value * 2
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    },
    // computed 中赋值成员属性
    {
      code: `import { computed, reactive } from 'vitarx'
      const state = reactive({ count: 0 })
      const double = computed(() => {
        state.count = 10
        return state.count * 2
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    },
    // computed 中计算属性访问的赋值
    {
      code: `import { computed, reactive } from 'vitarx'
      const state = reactive({ count: 0 })
      const key = 'count'
      const double = computed(() => {
        state[key] = 10
        return state.count * 2
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    },
    // 命名空间导入
    {
      code: `import * as vx from 'vitarx'
      const state = vx.reactive({ count: 0 })
      const double = vx.computed(() => {
        state.count++
        return state.count * 2
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    },
    // 别名导入
    {
      code: `import { computed as c, reactive as r } from 'vitarx'
      const state = r({ count: 0 })
      const double = c(() => {
        state.count = 10
        return state.count * 2
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    },
    // 复合赋值运算符
    {
      code: `import { computed, reactive } from 'vitarx'
      const state = reactive({ count: 0 })
      const double = computed(() => {
        state.count += 10
        return state.count * 2
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    },
    // 嵌套 computed：内层 computed 的 getter 中的副作用应报告
    {
      code: `import { computed, reactive } from 'vitarx'
      const state = reactive({ count: 0 })
      const outer = computed(() => {
        const inner = computed(() => {
          state.count = 10
          return state.count * 2
        })
        return inner.value
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    },
    // 对象形式 computed 的 getter 中产生副作用应报告
    {
      code: `import { computed, reactive } from 'vitarx'
      const state = reactive({ count: 0 })
      const double = computed({
        get: () => {
          state.count = 10
          return state.count * 2
        }
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    },
    // 别名导入 + computed 中赋值成员属性
    {
      code: `import { computed as c, reactive as r } from 'vitarx'
      const s = r({})
      c(() => {
        s.count = 1
      })`,
      errors: [{ messageId: 'noSideEffect' }]
    }
  ]
})
