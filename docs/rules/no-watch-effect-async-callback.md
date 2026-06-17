# no-watch-effect-async-callback

禁止 watchEffect / watchPostEffect / watchSyncEffect 使用 async 回调函数

## 规则说明

`watchEffect`、`watchPostEffect` 和 `watchSyncEffect` 接受一个回调函数，该回调函数可以通过 `onCleanup` 参数注册清理函数。

当回调函数被声明为 `async` 函数时，它会返回一个 `Promise` 对象而非 `undefined`。这会破坏 effect 的同步清理机制，导致 `onCleanup` 注册的清理函数无法正确执行，可能引发内存泄漏或状态不一致等问题。

因此，这些 watch effect API 的回调函数不应是 `async` 函数。如果需要执行异步操作，应在同步回调中调用异步函数，并通过 `onCleanup` 注册取消逻辑。

## ❌ 错误示例

```tsx
import { watchEffect } from "vitarx"

watchEffect(async () => {
  const data = await fetchData()
  console.log(data)
})
```

```tsx
import { watchPostEffect } from "vitarx"

watchPostEffect(async (onCleanup) => {
  const data = await fetchData()
  onCleanup(() => {
    // 清理逻辑可能无法正确执行
  })
})
```

## ✅ 正确示例

```tsx
import { watchEffect } from "vitarx"

watchEffect((onCleanup) => {
  let cancelled = false
  fetchData().then((data) => {
    if (!cancelled) {
      console.log(data)
    }
  })
  onCleanup(() => {
    cancelled = true
  })
})
```

```tsx
import { watchSyncEffect } from "vitarx"

watchSyncEffect(() => {
  console.log("sync effect")
})
```

## 何时使用

- 当你希望确保 watch effect 的清理函数能正确执行时
- 当你希望避免因 async 回调导致的潜在内存泄漏时
- 适用于所有使用 vitarx watch effect API 的项目
