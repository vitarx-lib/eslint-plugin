# no-reactive-reassign

禁止对 reactive/shallowReactive 变量整体重新赋值

## 规则说明

`reactive` 和 `shallowReactive` 返回的是 Proxy 代理对象。如果对变量整体重新赋值，变量会指向一个新对象，原来的代理对象被丢弃，所有依赖该代理的响应式追踪都会失效。

此规则只检测整体赋值（`state = newObj`），不检测属性赋值（`state.prop = value`），因为属性赋值是合法的响应式操作。

## ❌ 错误示例

```tsx
import { reactive } from "vitarx"

let state = reactive({ name: "张三" })
// 整体赋值会丢失原代理对象的响应性追踪
state = { name: "李四" }
```

## ✅ 正确示例

```tsx
import { reactive } from "vitarx"

const state = reactive({ name: "张三" })
// 修改属性是合法的
state.name = "李四"

// 如果需要整体替换，请使用 ref
import { ref } from "vitarx"
const stateRef = ref({ name: "张三" })
stateRef.value = { name: "李四" }
```

## 何时使用

- 当你希望确保 reactive 变量不会被意外重新赋值时
- 适用于所有使用 `reactive`/`shallowReactive` 的项目
- 建议在推荐规则集中启用
