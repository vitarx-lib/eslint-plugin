# no-ref-value-in-jsx

禁止在 JSX 中使用 ref.value

## 规则说明

在 vitarx 框架中，JSX 模板会自动解包 ref 变量。因此在 JSX 表达式容器中直接使用 `ref.value` 是多余的，且可能导致类型错误或运行时错误。

此规则会检测 JSX 表达式容器（`{expr}`）中形如 `refVar.value` 的访问，其中 `refVar` 是由 `ref`、`shallowRef`、`computed` 或 `toRefs` 创建的变量。

**注意**：此规则仅检测 JSX 表达式容器中的 `.value` 访问，不会检测普通 JavaScript 代码中的 `.value` 访问（如在事件处理函数或计算函数中）。

## ❌ 错误示例

```tsx
import { ref } from "vitarx"

const count = ref(0)
const el = <div>{count.value}</div>
```

```tsx
import { ref, computed } from "vitarx"

const count = ref(0)
const double = computed(() => count.value * 2)
const el = <div>{double.value}</div>
```

```tsx
import { reactive, toRefs } from "vitarx"

const state = reactive({ count: 0 })
const { count } = toRefs(state)
const el = <div>{count.value}</div>
```

## ✅ 正确示例

```tsx
import { ref } from "vitarx"

const count = ref(0)
const el = <div>{count}</div>
```

```tsx
import { ref, computed } from "vitarx"

const count = ref(0)
// 在普通 JS 代码中仍然需要使用 .value
const double = computed(() => count.value * 2)
// 在 JSX 中直接使用，框架会自动解包
const el = <div>{double}</div>
```

```tsx
import { reactive, toRefs } from "vitarx"

const state = reactive({ count: 0 })
const { count } = toRefs(state)
const el = <div>{count}</div>
```

## 何时使用

当你在 vitarx 项目中使用 JSX 语法时，推荐启用此规则以避免在 JSX 中错误地使用 `.value` 访问 ref 变量。
