# no-v-model-on-native

禁止在原生 HTML 元素上使用 v-model

## 规则说明

在 vitarx 框架中，`v-model` 仅用于组件的 `modelValue` 绑定。在原生 HTML 元素（如 `input`、`textarea`、`div` 等小写标签）上使用 `v-model` 会导致运行时错误或不符合预期的行为。

原生 HTML 元素应使用 `value` + `onInput`（或 `onChange`）等方式手动实现双向绑定。

此规则会检测原生 HTML 元素（标签名以小写字母开头）上是否使用了 `v-model` 属性。

## ❌ 错误示例

```tsx
import { ref } from "vitarx"

const text = ref("")
const el = <input v-model={text} />
```

```tsx
import { ref } from "vitarx"

const text = ref("")
const el = <textarea v-model={text} />
```

## ✅ 正确示例

```tsx
import { ref } from "vitarx"

const text = ref("")
// 在自定义组件上使用 v-model
const el = <MyInput v-model={text} />
```

```tsx
import { ref } from "vitarx"

const text = ref("")
// 在原生元素上手动绑定
const el = <input value={text} onInput={(e) => (text.value = e.target.value)} />
```

## 何时使用

当你在 vitarx 项目中使用 JSX 语法时，推荐启用此规则以避免在原生 HTML 元素上错误地使用 `v-model`，确保 `v-model` 仅用于自定义组件的 `modelValue` 绑定。
