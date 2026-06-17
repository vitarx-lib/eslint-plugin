# no-async-lifecycle-call

禁止在 async 函数中调用生命周期钩子

## 规则说明

vitarx 的生命周期钩子（`onInit`、`onBeforeMount`、`onShow`、`onMounted`、`onHide`、`onDispose`、`onError`、`onViewSwitch`）必须在组件函数体的同步执行阶段调用。在 `async` 函数中调用会导致钩子无法正确注册到当前组件实例，因为 `async` 函数在第一个 `await` 之后的部分会脱离组件的同步执行上下文。

该规则会检测所有在 `async` 函数内部调用的生命周期钩子，并报告错误。

**注意**：`onMounted(async () => { await fetch() })` 是合法的 —— 钩子调用本身是同步的，`async` 只是回调函数的修饰符。

## ❌ 错误示例

```tsx
import { onMounted } from "vitarx"

async function init() {
  onMounted(() => {
    console.log("mounted")
  })
}
```

```tsx
import { onShow } from "vitarx"

const setup = async () => {
  onShow(() => {
    console.log("show")
  })
}
```

```tsx
import * as vx from "vitarx"

async function init() {
  vx.onMounted(() => {})
}
```

## ✅ 正确示例

```tsx
import { onMounted } from "vitarx"

function App() {
  onMounted(() => {
    console.log("mounted")
  })
}
```

```tsx
import { onMounted } from "vitarx"

function App() {
  // async 回调是合法的，因为 onMounted 调用本身是同步的
  onMounted(async () => {
    await fetch("/api/data")
  })
}
```

```tsx
import * as vx from "vitarx"

function App() {
  vx.onMounted(() => {})
}
```

## 何时使用

- 当你希望确保生命周期钩子被正确注册时
- 当团队中存在误将生命周期钩子放入 `async` 函数的代码时
- 推荐在所有 vitarx 项目中启用此规则
