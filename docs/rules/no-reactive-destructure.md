# no-reactive-destructure

禁止解构 reactive/shallowReactive 对象

## 规则说明

`reactive` 和 `shallowReactive` 创建的响应式对象在被解构后会丢失响应性。解构得到的是普通值，不再被响应式系统追踪。

此规则会检测以下两种解构形式：

- 直接调用并解构：`const { name } = reactive({})`
- 解构 reactive 变量：`const { name } = state`（其中 `state` 由 `reactive` 创建）

## ❌ 错误示例

```tsx
import { reactive } from "vitarx"

// 直接调用并解构 — 丢失响应性
const { name } = reactive({ name: "张三" })

// 解构 reactive 变量 — 丢失响应性
const state = reactive({ name: "张三" })
const { name } = state
```

## ✅ 正确示例

```tsx
import { reactive, toRefs } from "vitarx"

// 使用 toRefs 将属性转换为 ref，保持响应性
const state = reactive({ name: "张三" })
const { name } = toRefs(state)

// 也可以直接对 toRefs 结果解构
const { name } = toRefs(reactive({ name: "张三" }))
```

## 何时使用

- 当你希望确保 reactive 对象的响应性不会因解构而丢失时
- 适用于所有使用 `reactive`/`shallowReactive` 的项目
- 建议在推荐规则集中启用
