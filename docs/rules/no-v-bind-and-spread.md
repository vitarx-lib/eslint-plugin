# no-v-bind-and-spread

禁止在同一元素上同时使用 v-bind 和 {...spread}

## 规则说明

在 vitarx 框架中，`v-bind` 和 `{...spread}` 都是用于批量绑定属性的语法。同时使用这两种语法会导致编译错误或语义冲突，因为编译器无法确定属性合并的优先级。

此规则会检测同一个 JSX 元素的开始标签上是否同时存在 `v-bind` 属性和 `{...spread}` 展开属性，如果同时存在则报错。

## ❌ 错误示例

```tsx
const attrs = { id: "a" }
const other = { class: "b" }
const el = <input v-bind={attrs} {...other} />
```

```tsx
const attrs = { id: "a" }
const other = { class: "b" }
const el = <input {...other} v-bind={attrs} />
```

## ✅ 正确示例

```tsx
// 只使用 v-bind
const attrs = { id: "a" }
const el = <input v-bind={attrs} />
```

```tsx
// 只使用 spread
const attrs = { id: "a" }
const el = <input {...attrs} />
```

```tsx
// 普通属性可以与 v-bind 或 spread 共存
const attrs = { id: "a" }
const el = <input type="text" v-bind={attrs} />
```

## 何时使用

当你在 vitarx 项目中使用 JSX 语法并需要批量绑定属性时，推荐启用此规则以避免 `v-bind` 和 `{...spread}` 同时使用导致的编译错误。
