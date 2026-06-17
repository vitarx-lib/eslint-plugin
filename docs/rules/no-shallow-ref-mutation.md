# no-shallow-ref-mutation

禁止修改 shallowRef 的内部属性

## 规则说明

`shallowRef` 只对 `.value` 的替换做浅层追踪。直接修改 `.value` 的内部属性（如 `state.value.name = 'x'`）不会触发视图更新，导致数据和视图不一致。

此规则检测以下操作：

- `shallowRef.value.prop = x`（赋值）
- `shallowRef.value.prop++`（更新）

替换整个 `.value`（`shallowRef.value = newObj`）是合法的，不会被检测。

## ❌ 错误示例

```tsx
import { shallowRef } from "vitarx"

const state = shallowRef({ name: "张三" })
// 修改内部属性不会触发更新
state.value.name = "李四"

const count = shallowRef({ value: 0 })
// 更新操作也不会触发更新
count.value.value++
```

## ✅ 正确示例

```tsx
import { shallowRef } from "vitarx"

const state = shallowRef({ name: "张三" })
// 替换整个 .value 才能触发更新
state.value = { name: "李四" }
```

## 何时使用

- 当你使用 `shallowRef` 管理对象状态时
- 适用于所有使用 `shallowRef` 的项目
- 建议在推荐规则集中启用
