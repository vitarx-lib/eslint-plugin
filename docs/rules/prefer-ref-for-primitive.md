# prefer-ref-for-primitive

reactive 不支持基本类型值，请使用 ref 代替

## 规则说明

`reactive` 只能代理对象类型。如果传入基本类型值（`string`、`number`、`boolean`、`null`），会直接返回原值，不会创建响应式代理，导致响应性丢失。

此规则检测以下调用：

- `reactive(123)`（数字）
- `reactive("hello")`（字符串）
- `reactive(true)`（布尔值）
- `reactive(null)`（null）
- ``reactive(`template`)``（模板字符串）

对于基本类型值，应使用 `ref` 代替。

## ❌ 错误示例

```tsx
import { reactive } from "vitarx"

// 基本类型值不会创建响应式代理
const count = reactive(123)
const name = reactive("hello")
const flag = reactive(true)
```

## ✅ 正确示例

```tsx
import { ref } from "vitarx"

// 使用 ref 处理基本类型
const count = ref(123)
const name = ref("hello")
const flag = ref(true)

// reactive 用于对象
import { reactive } from "vitarx"
const state = reactive({ count: 0, name: "hello" })
```

## 何时使用

- 当你希望确保 `reactive` 只用于对象类型时
- 适用于所有使用 `reactive` 的项目
- 建议在推荐规则集中启用
