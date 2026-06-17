# require-for-key

For 组件应提供 key 属性以优化列表渲染性能

## 规则说明

`For` 组件的 `key` 属性用于标识列表项的唯一性，帮助框架高效地复用和移动 DOM 节点。虽然 `key` 不是必填的，但**强烈建议**提供，否则框架会发出运行时警告。

此规则会在检测到 `<For>` 组件缺少 `key` 属性时发出警告。

## ❌ 错误示例

```tsx
import { For, reactive } from "vitarx"

function App() {
  const items = reactive([{ id: 1, name: "张三" }])
  return <For each={items}>{(item) => <div>{item.name}</div>}</For>
}
```

## ✅ 正确示例

```tsx
import { For, reactive } from "vitarx"

function App() {
  const items = reactive([{ id: 1, name: "张三" }])
  return (
    <For each={items} key="id">
      {(item) => <div>{item.name}</div>}
    </For>
  )
}
```

也支持函数形式的 key：

```tsx
<For each={items} key={(item) => item.id}>
  {(item) => <div>{item.name}</div>}
</For>
```

## 何时使用

- 适用于所有使用 `For` 组件的 vitarx 项目
- 建议在推荐规则集中启用，以在编译阶段发现缺少 key 的问题
