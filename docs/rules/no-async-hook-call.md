# no-async-hook-call

禁止在 async 函数中调用组合式 Hook

## 规则说明

vitarx 的组合式 Hook（`useId`、`useModel`、`useRef`、`useApp`、`useInstance`、`useView`、`useChildren`、`useFastChild`、`useSuspense`）依赖当前组件实例上下文，只能在组件函数体的同步执行阶段调用。在 `async` 函数中调用会无法获取正确的组件实例，导致 Hook 行为异常或抛出错误。

该规则会检测所有在 `async` 函数内部调用的组合式 Hook，并报告错误。

**注意**：`useSuspense(async () => { ... })` 是合法的 —— Hook 调用本身是同步的，`async` 只是回调函数的修饰符。

## ❌ 错误示例

```tsx
import { useApp } from "vitarx"

async function loadData() {
  const app = useApp()
  await app.fetch("/api/data")
}
```

```tsx
import { useId } from "vitarx"

const loadData = async () => {
  const id = useId()
}
```

```tsx
import * as vx from "vitarx"

async function init() {
  const app = vx.useApp()
}
```

## ✅ 正确示例

```tsx
import { useApp } from "vitarx"

function App() {
  const app = useApp()
}
```

```tsx
import { useSuspense } from "vitarx"

function App() {
  // async 回调是合法的，因为 useSuspense 调用本身是同步的
  useSuspense(async () => {
    return await fetch("/api/data")
  })
}
```

```tsx
import * as vx from "vitarx"

function App() {
  const app = vx.useApp()
}
```

## 何时使用

- 当你希望确保组合式 Hook 被正确调用时
- 当团队中存在误将组合式 Hook 放入 `async` 函数的代码时
- 推荐在所有 vitarx 项目中启用此规则
