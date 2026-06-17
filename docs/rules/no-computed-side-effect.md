# no-computed-side-effect

禁止在 computed 的 getter 函数中产生副作用（修改成员属性）

## 规则说明

`computed()` 创建的 getter 函数应当是纯函数——即相同的输入始终产生相同的输出，且不产生任何副作用。

在 getter 中修改外部状态（如修改成员属性 `obj.prop = x` 或 `obj.prop++`）会导致：

1. **难以追踪的状态变化**：副作用隐藏在看似纯计算的逻辑中，调试困难
2. **不可预测的执行时机**：getter 可能被多次调用，副作用也会多次执行
3. **破坏响应式系统的假设**：响应式系统假设 computed 是纯函数，副作用可能引发无限循环或性能问题

本规则检测 `computed()` 回调函数**直接作用域**中的成员属性修改（`AssignmentExpression` 和 `UpdateExpression`，且左侧/参数为 `MemberExpression`）。局部变量赋值不会报告，嵌套函数中的副作用也不会报告。

## ❌ 错误示例

```tsx
import { computed, ref } from "vitarx"

const count = ref(0)
const double = computed(() => {
  count.value++ // 副作用！
  return count.value * 2
})
```

```tsx
import { computed, reactive } from "vitarx"

const state = reactive({ count: 0 })
const double = computed(() => {
  state.count = 10 // 副作用！
  return state.count * 2
})
```

## ✅ 正确示例

```tsx
import { computed, ref } from "vitarx"

const count = ref(0)
const double = computed(() => count.value * 2)
```

```tsx
import { computed, reactive } from "vitarx"

const state = reactive({ count: 0 })
const double = computed(() => state.count * 2)
```

如果需要在状态变化时执行副作用，请使用 `watchEffect` 或 `watch`：

```tsx
import { watchEffect, ref } from "vitarx"

const count = ref(0)
watchEffect(() => {
  console.log(count.value)
})
```

## 何时使用

- 当你希望保持 `computed` getter 的纯函数特性时
- 当你希望避免因副作用导致的状态追踪困难时
- 适用于所有使用 vitarx `computed()` API 的项目
