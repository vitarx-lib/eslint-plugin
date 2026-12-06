# no-ref-value-in-jsx

提示 JSX 中可以安全省略的 ref.value

## 规则说明

在 Vitarx 中，JSX 模板支持自动解包 ref。若省略 `.value` 不会改变类型约束，本规则会提示使用简洁写法。显式取值承担类型收窄时应保留，不能为了消除提示而放宽组件或框架类型。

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

## 类型收窄与组件属性

启用 `parserOptions.projectService` 或 `parserOptions.project` 后，规则读取 TypeScript 的流式类型和属性上下文类型。以下写法合法，不会报警：

```tsx
const row = ref<Row | null>(null)
const view = row.value && <Card row={row.value} />
```

这里 `row.value` 已被收窄为 `Row`，但 `row` 仍然是 `Ref<Row | null>`。规则会保留显式取值；组件要求非空数据的类型声明保持严格。`undefined`、提前返回、三元表达式和字面量联合类型的收窄同样适用。

未启用类型信息时，规则无法证明组件属性接受原始引用，因此保守保留组件属性中的 `.value`；原生属性和普通文本仍执行原有检查。启用类型信息后，不需要显式取值的非空组件属性仍会提示。

## 条件指令

`v-if` 和 `v-else-if` 的条件表达式允许显式使用 `.value`：

```tsx
<Card v-if={row.value} row={row} />
<Card v-else-if={other.value} row={other} />
<span v-else>暂无数据</span>
```

这些示例说明规则对条件指令的处理，不代表 TypeScript 能通过指令收窄其他属性。若 `row` 或 `other` 的声明可空，而组件要求非空，上述引用传参仍可能产生 TypeScript 错误；本规则不掩盖或修复该错误。需要类型收窄时可使用前述 `&&`、三元表达式或提前返回写法。`v-else` 不携带条件表达式。
