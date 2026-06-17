import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/no-async-hook-call.js"

createRuleTester().run("no-async-hook-call", rule, {
  valid: [
    // 同步函数中调用组合式 Hook
    `import { useApp } from 'vitarx'
function App() {
  const app = useApp()
}`,
    // 同步箭头函数中调用组合式 Hook
    `import { useId } from 'vitarx'
const App = () => {
  const id = useId()
}`,
    // async 回调作为参数 — useSuspense 调用本身是同步的
    `import { useSuspense } from 'vitarx'
function App() {
  useSuspense(async () => {
    return await fetch('/api')
  })
}`,
    // 命名空间导入在同步函数中调用
    `import * as vx from 'vitarx'
function App() {
  const app = vx.useApp()
}`,
    // 非 vitarx 导入的同名函数不受影响
    `import { useApp } from 'other-lib'
async function loadData() {
  const app = useApp()
}`,
    // 不相关的 vitarx API 调用
    `import { ref } from 'vitarx'
async function init() {
  const count = ref(0)
}`,
    // 同步函数嵌套同步函数调用组合式 Hook
    `import { useModel } from 'vitarx'
function App() {
  function helper() {
    const model = useModel()
  }
  helper()
}`,
    // 别名导入在同步函数中调用
    `import { useApp as ua } from 'vitarx'
function App() {
  const app = ua()
}`
  ],
  invalid: [
    // async 函数声明中调用组合式 Hook
    {
      code: `import { useApp } from 'vitarx'
async function loadData() {
  const app = useApp()
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // async 箭头函数中调用组合式 Hook
    {
      code: `import { useId } from 'vitarx'
const loadData = async () => {
  const id = useId()
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // async 函数表达式中调用组合式 Hook
    {
      code: `import { useRef } from 'vitarx'
const loadData = async function () {
  const r = useRef(null)
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // 嵌套 async 函数中调用组合式 Hook
    {
      code: `import { useInstance } from 'vitarx'
async function outer() {
  async function inner() {
    const inst = useInstance()
  }
  await inner()
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // 命名空间导入在 async 函数中调用
    {
      code: `import * as vx from 'vitarx'
async function loadData() {
  const app = vx.useApp()
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // 同步函数定义在 async 函数内部，调用组合式 Hook
    {
      code: `import { useView } from 'vitarx'
async function loadData() {
  function helper() {
    const view = useView()
  }
  helper()
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // 别名导入在 async 函数中调用
    {
      code: `import { useApp as ua } from 'vitarx'
async function f() {
  ua()
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // async 边界回调：setTimeout 回调中调用组合式 Hook
    {
      code: `import { useApp } from 'vitarx'
async function f() {
  setTimeout(() => {
    useApp()
  })
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // useModel 在 async 函数中调用
    {
      code: `import { useModel } from 'vitarx'
async function f() {
  useModel()
}`,
      errors: [{ messageId: "asyncHookCall" }]
    },
    // useChildren 在 async 函数中调用
    {
      code: `import { useChildren } from 'vitarx'
async function f() {
  useChildren()
}`,
      errors: [{ messageId: "asyncHookCall" }]
    }
  ]
})
