import rule from '../../src/rules/no-async-lifecycle-call.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('no-async-lifecycle-call', rule, {
  valid: [
    // 同步函数中调用生命周期钩子
    `import { onMounted } from 'vitarx'
function App() {
  onMounted(() => {})
}`,
    // 同步箭头函数中调用生命周期钩子
    `import { onInit } from 'vitarx'
const App = () => {
  onInit(() => {})
}`,
    // async 回调作为参数 — onMounted 调用本身是同步的
    `import { onMounted } from 'vitarx'
function App() {
  onMounted(async () => {
    await fetch('/api')
  })
}`,
    // 命名空间导入在同步函数中调用
    `import * as vx from 'vitarx'
function App() {
  vx.onMounted(() => {})
}`,
    // 非 vitarx 导入的同名函数不受影响
    `import { onMounted } from 'other-lib'
async function init() {
  onMounted(() => {})
}`,
    // 不相关的 vitarx API 调用
    `import { ref } from 'vitarx'
async function init() {
  const count = ref(0)
}`,
    // 同步函数嵌套同步函数调用生命周期钩子
    `import { onMounted } from 'vitarx'
function App() {
  function helper() {
    onMounted(() => {})
  }
  helper()
}`,
    // 别名导入在同步函数中调用
    `import { onMounted as mounted } from 'vitarx'
function App() {
  mounted(() => {})
}`
  ],
  invalid: [
    // async 函数声明中调用生命周期钩子
    {
      code: `import { onMounted } from 'vitarx'
async function init() {
  onMounted(() => {})
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // async 箭头函数中调用生命周期钩子
    {
      code: `import { onInit } from 'vitarx'
const init = async () => {
  onInit(() => {})
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // async 函数表达式中调用生命周期钩子
    {
      code: `import { onShow } from 'vitarx'
const init = async function () {
  onShow(() => {})
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // 嵌套 async 函数中调用生命周期钩子
    {
      code: `import { onMounted } from 'vitarx'
async function outer() {
  async function inner() {
    onMounted(() => {})
  }
  await inner()
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // 命名空间导入在 async 函数中调用
    {
      code: `import * as vx from 'vitarx'
async function init() {
  vx.onMounted(() => {})
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // 同步函数定义在 async 函数内部，调用生命周期钩子
    {
      code: `import { onMounted } from 'vitarx'
async function init() {
  function helper() {
    onMounted(() => {})
  }
  helper()
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // 别名导入在 async 函数中调用
    {
      code: `import { onMounted as mounted } from 'vitarx'
async function init() {
  mounted(() => {})
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // @vitarx/core 子包导入在 async 函数中调用
    {
      code: `import { onMounted } from '@vitarx/core'
async function init() {
  onMounted(() => {})
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // async 边界回调：Promise.then 回调中调用生命周期钩子
    {
      code: `import { onMounted } from 'vitarx'
async function init() {
  Promise.resolve().then(() => {
    onMounted(() => {})
  })
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // onDispose 在 async 函数中调用
    {
      code: `import { onDispose } from 'vitarx'
async function init() {
  onDispose(() => {})
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    },
    // onError 在 async 函数中调用
    {
      code: `import { onError } from 'vitarx'
async function init() {
  onError(() => {})
}`,
      errors: [{ messageId: 'asyncLifecycleCall' }]
    }
  ]
})
