import rule from '../../src/rules/no-watch-effect-async-callback.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('no-watch-effect-async-callback', rule, {
  valid: [
    // watchEffect 同步回调
    `import { watchEffect } from 'vitarx'
    watchEffect(() => { console.log('ok') })`,

    // watchPostEffect 同步回调
    `import { watchPostEffect } from 'vitarx'
    watchPostEffect(() => { console.log('ok') })`,

    // watchSyncEffect 同步回调
    `import { watchSyncEffect } from 'vitarx'
    watchSyncEffect(() => { console.log('ok') })`,

    // watchEffect 同步函数表达式
    `import { watchEffect } from 'vitarx'
    watchEffect(function () { console.log('ok') })`,

    // watchEffect 带 onCleanup 的同步回调
    `import { watchEffect } from 'vitarx'
    watchEffect((onCleanup) => {
      const timer = setTimeout(() => {}, 100)
      onCleanup(() => clearTimeout(timer))
    })`,

    // 嵌套 async 函数不应报告（外层是同步回调）
    `import { watchEffect } from 'vitarx'
    watchEffect(() => {
      const handler = async () => { await fetch() }
      handler()
    })`,

    // 无回调参数时不报告
    `import { watchEffect } from 'vitarx'
    watchEffect()`,

    // 非函数回调不报告
    `import { watchEffect } from 'vitarx'
    watchEffect(null)`,

    // 非 vitarx 导入的 watchEffect 不报告
    `import { watchEffect } from 'other-lib'
    watchEffect(async () => { await fetch() })`,

    // 命名空间导入的同步回调
    `import * as vx from 'vitarx'
    vx.watchEffect(() => { console.log('ok') })`,

    // 别名导入的同步回调
    `import { watchEffect as we } from 'vitarx'
    we(() => { console.log('ok') })`,

    // 别名导入的空同步回调
    `import { watchEffect as we } from 'vitarx'
    we(() => {})`
  ],
  invalid: [
    // watchEffect async 箭头函数
    {
      code: `import { watchEffect } from 'vitarx'
      watchEffect(async () => { await fetch() })`,
      errors: [{ messageId: 'asyncCallback' }]
    },
    // watchEffect async 函数表达式
    {
      code: `import { watchEffect } from 'vitarx'
      watchEffect(async function () { await fetch() })`,
      errors: [{ messageId: 'asyncCallback' }]
    },
    // watchPostEffect async 回调
    {
      code: `import { watchPostEffect } from 'vitarx'
      watchPostEffect(async () => { await fetch() })`,
      errors: [{ messageId: 'asyncCallback' }]
    },
    // watchSyncEffect async 回调
    {
      code: `import { watchSyncEffect } from 'vitarx'
      watchSyncEffect(async () => { await fetch() })`,
      errors: [{ messageId: 'asyncCallback' }]
    },
    // 命名空间导入的 async 回调
    {
      code: `import * as vx from 'vitarx'
      vx.watchEffect(async () => { await fetch() })`,
      errors: [{ messageId: 'asyncCallback' }]
    },
    // 别名导入的 async 回调
    {
      code: `import { watchEffect as we } from 'vitarx'
      we(async () => { await fetch() })`,
      errors: [{ messageId: 'asyncCallback' }]
    },
    // 带 onCleanup 参数的 async 回调
    {
      code: `import { watchEffect } from 'vitarx'
      watchEffect(async (onCleanup) => {
        const data = await fetch()
        onCleanup(() => {})
      })`,
      errors: [{ messageId: 'asyncCallback' }]
    },
    // 别名导入的空 async 回调
    {
      code: `import { watchEffect as we } from 'vitarx'
      we(async () => {})`,
      errors: [{ messageId: 'asyncCallback' }]
    }
  ]
})
