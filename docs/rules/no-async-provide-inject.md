# no-async-provide-inject

禁止在 async 函数中调用 provide 或 inject

## 规则说明

vitarx 的 `provide` 和 `inject` 必须在组件函数体的同步执行阶段调用。`provide` 用于向后代组件提供依赖注入的值，`inject` 用于获取祖先组件提供的值。在 `async` 函数中调用会无法正确注册或获取依赖注入的值，因为 `async` 函数在第一个 `await` 之后的部分会脱离组件的同步执行上下文。

该规则会检测所有在 `async` 函数内部调用的 `provide` 和 `inject`，并报告错误。

## ❌ 错误示例

```tsx
import { provide } from "vitarx"

async function setup() {
  provide("key", "value")
}
```

```tsx
import { inject } from "vitarx"

const setup = async () => {
  const value = inject("key")
}
```

```tsx
import * as vx from "vitarx"

async function setup() {
  vx.provide("key", "value")
}
```

## ✅ 正确示例

```tsx
import { provide, inject } from "vitarx"

function App() {
  provide("key", "value")
}
```

```tsx
import { inject } from "vitarx"

function Child() {
  const value = inject("key")
}
```

```tsx
import * as vx from "vitarx"

function App() {
  vx.provide("key", "value")
  const v = vx.inject("key")
}
```

## 何时使用

- 当你希望确保 `provide` / `inject` 被正确调用时
- 当团队中存在误将 `provide` / `inject` 放入 `async` 函数的代码时
- 推荐在所有 vitarx 项目中启用此规则
