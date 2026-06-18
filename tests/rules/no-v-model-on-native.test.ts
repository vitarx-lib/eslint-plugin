/**
 * no-v-model-on-native 规则测试模块。
 */

import rule from '../../src/rules/no-v-model-on-native.js'
import { createRuleTester } from '../test-utils.js'

const ruleTester = createRuleTester()

ruleTester.run('no-v-model-on-native', rule, {
  valid: [
    // 在自定义组件上使用 v-model
    {
      code: `
        import { ref } from 'vitarx'
        const text = ref('')
        const el = <MyInput v-model={text} />
      `
    },
    // 原生元素不使用 v-model，使用 value + onInput
    {
      code: `
        import { ref } from 'vitarx'
        const text = ref('')
        const el = <input value={text} onInput={e => text.value = e.target.value} />
      `
    },
    // 原生元素使用其他属性
    {
      code: `
        const el = <input type="text" id="a" />
      `
    },
    // 大写开头的组件名使用 v-model
    {
      code: `
        import { ref } from 'vitarx'
        const val = ref('')
        const el = <CustomComponent v-model={val} />
      `
    },
    // 多个属性中包含 v-model，但在组件上
    {
      code: `
        import { ref } from 'vitarx'
        const val = ref('')
        const el = <MyInput type="text" v-model={val} placeholder="input" />
      `
    }
  ],
  invalid: [
    // 在 input 原生元素上使用 v-model
    {
      code: `
        import { ref } from 'vitarx'
        const text = ref('')
        const el = <input v-model={text} />
      `,
      errors: [{ messageId: 'noVModelOnNative' }]
    },
    // 在 div 原生元素上使用 v-model
    {
      code: `
        import { ref } from 'vitarx'
        const text = ref('')
        const el = <div v-model={text} />
      `,
      errors: [{ messageId: 'noVModelOnNative' }]
    },
    // 在原生元素上混合其他属性使用 v-model
    {
      code: `
        import { ref } from 'vitarx'
        const text = ref('')
        const el = <input type="text" v-model={text} placeholder="input" />
      `,
      errors: [{ messageId: 'noVModelOnNative' }]
    },
    // 在 textarea 上使用 v-model
    {
      code: `
        import { ref } from 'vitarx'
        const text = ref('')
        const el = <textarea v-model={text} />
      `,
      errors: [{ messageId: 'noVModelOnNative' }]
    }
  ]
})
