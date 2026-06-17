# no-shallow-reactive-nested-mutation

禁止修改 shallowReactive 的嵌套属性

## 规则说明

`shallowReactive` 只对根级属性做浅层响应式追踪。修改嵌套属性（如 `state.nested.name = 'x'`）不会触发视图更新，导致数据和视图不一致。

此规则检测以下操作：

- `shallowReactive.nested.prop = x`（赋值）
- `shallowReactive.nested.prop++`（更新）

修改根级属性（`shallowReactive.prop = x`）是合法的，不会被检测。

## ❌ 错误示例

```tsx
import { shallowReactive } from "vitarx"

const state = shallowReactive({ nested: { name: "张三" } })
// 修改嵌套属性不会触发更新
state.nested.name = "李四"

const deep = shallowReactive({ a: { b: { c: 1 } } })
// 多层嵌套同样不会触发更新
deep.a.b.c = 2
```

## ✅ 正确示例

```tsx
import { shallowReactive } from "vitarx"

const state = shallowReactive({ name: "张三" })
// 修改根级属性可以触发更新
state.name = "李四"

// 如果需要嵌套响应式，请使用 reactive
import { reactive } from "vitarx"
const deepState = reactive({ nested: { name: "张三" } })
deepState.nested.name = "李四"
```

## 何时使用

- 当你使用 `shallowReactive` 管理对象状态时
- 适用于所有使用 `shallowReactive` 的项目
- 建议在推荐规则集中启用
