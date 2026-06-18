import rule from '../../src/rules/no-async-provide-inject.js'
import { createRuleTester } from '../test-utils.js'

createRuleTester().run('no-async-provide-inject', rule, {
  valid: [
    // 同步函数中调用 provide
    `import { provide } from 'vitarx'
function App() {
  provide('key', 'value')
}`,
    // 同步函数中调用 inject
    `import { inject } from 'vitarx'
function App() {
  const value = inject('key')
}`,
    // 同步箭头函数中调用 provide
    `import { provide } from 'vitarx'
const App = () => {
  provide('key', 'value')
}`,
    // async 回调作为参数 — provide 调用本身是同步的（假设场景）
    `import { provide } from 'vitarx'
function App() {
  provide('key', async () => {
    return await fetch('/api')
  })
}`,
    // 命名空间导入在同步函数中调用
    `import * as vx from 'vitarx'
function App() {
  vx.provide('key', 'value')
  const v = vx.inject('key')
}`,
    // 非 vitarx 导入的同名函数不受影响
    `import { provide } from 'other-lib'
async function setup() {
  provide('key', 'value')
}`,
    // 不相关的 vitarx API 调用
    `import { ref } from 'vitarx'
async function init() {
  const count = ref(0)
}`,
    // 同步函数嵌套同步函数调用 provide
    `import { provide } from 'vitarx'
function App() {
  function helper() {
    provide('key', 'value')
  }
  helper()
}`,
    // 别名导入在同步函数中调用
    `import { provide as prov } from 'vitarx'
function App() {
  prov('key', 'value')
}`
  ],
  invalid: [
    // async 函数声明中调用 provide
    {
      code: `import { provide } from 'vitarx'
async function setup() {
  provide('key', 'value')
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    },
    // async 函数声明中调用 inject
    {
      code: `import { inject } from 'vitarx'
async function setup() {
  const value = inject('key')
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    },
    // async 箭头函数中调用 provide
    {
      code: `import { provide } from 'vitarx'
const setup = async () => {
  provide('key', 'value')
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    },
    // async 函数表达式中调用 inject
    {
      code: `import { inject } from 'vitarx'
const setup = async function () {
  const value = inject('key')
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    },
    // 嵌套 async 函数中调用 provide
    {
      code: `import { provide } from 'vitarx'
async function outer() {
  async function inner() {
    provide('key', 'value')
  }
  await inner()
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    },
    // 命名空间导入在 async 函数中调用
    {
      code: `import * as vx from 'vitarx'
async function setup() {
  vx.provide('key', 'value')
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    },
    // 同步函数定义在 async 函数内部，调用 inject
    {
      code: `import { inject } from 'vitarx'
async function setup() {
  function helper() {
    const value = inject('key')
  }
  helper()
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    },
    // 别名导入在 async 函数中调用
    {
      code: `import { provide as prov } from 'vitarx'
async function f() {
  prov('k', 1)
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    },
    // async 边界回调：Promise.then 回调中调用 provide
    {
      code: `import { provide } from 'vitarx'
async function f() {
  Promise.resolve().then(() => {
    provide('k', 1)
  })
}`,
      errors: [{ messageId: 'asyncProvideInject' }]
    }
  ]
})
