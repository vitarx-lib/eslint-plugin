# no-define-expose-in-builder

禁止在 builder() 回调函数中调用 defineExpose()

## 规则说明

`builder()` 创建的是纯函数视图，没有独立的组件实例。因此，在 `builder()` 的回调函数中调用 `defineExpose()` 是无效的——父组件无法通过 ref 获取到暴露的方法或属性。

如果需要使用 `defineExpose()` 暴露组件方法，应使用普通的函数组件（`function` 声明或箭头函数赋值），而非 `builder()`。

注意：本规则仅检测 `builder()` 回调函数**直接作用域**中的 `defineExpose()` 调用。如果 `defineExpose()` 位于回调内部嵌套的其他函数中，则不会报告（因为这种情况下通常是延迟调用，开发者可能有自己的处理逻辑）。

## ❌ 错误示例

```tsx
import { builder, defineExpose } from "vitarx"

const MyComponent = builder((props) => {
  defineExpose({ method: () => {} })
  return <div />
})
```

```tsx
import * as vx from "vitarx"

const MyComponent = vx.builder(() => {
  vx.defineExpose({ method: () => {} })
  return <div />
})
```

## ✅ 正确示例

```tsx
import { defineExpose } from "vitarx"

function MyComponent() {
  defineExpose({ method: () => {} })
  return <div />
}
```

```tsx
import { defineExpose } from "vitarx"

const MyComponent = () => {
  defineExpose({ method: () => {} })
  return <div />
}
```

## 何时使用

- 当你希望确保 `defineExpose()` 只在有组件实例的函数组件中使用时
- 当你希望避免开发者在 `builder()` 中误用 `defineExpose()` 时
- 适用于所有使用 vitarx `builder()` API 的项目
