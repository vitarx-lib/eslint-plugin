# no-readonly-mutation

禁止修改 readonly/shallowReadonly 代理的属性

## 规则说明

`readonly` 和 `shallowReadonly` 创建的是只读代理。修改其属性在开发模式下会产生警告，在生产环境下修改会静默失败，导致难以排查的 bug。

此规则检测以下操作：

- `readonlyState.prop = x`（赋值）
- `readonlyState.prop++`（更新）

## ❌ 错误示例

```tsx
import { readonly } from "vitarx"

const state = readonly({ name: "张三", count: 0 })
// 修改只读对象的属性会失败
state.name = "李四"
state.count++
```

## ✅ 正确示例

```tsx
import { reactive, readonly } from "vitarx"

// 修改原始对象，只读代理会自动更新
const original = reactive({ name: "张三" })
const state = readonly(original)
original.name = "李四"
```

## 何时使用

- 当你使用 `readonly`/`shallowReadonly` 创建只读代理时
- 适用于所有使用只读代理的项目
- 建议在推荐规则集中启用
