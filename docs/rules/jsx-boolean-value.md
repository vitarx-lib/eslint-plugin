# jsx-boolean-value

布尔属性简写一致性

## 规则说明

在 JSX 中，布尔属性可以简写（`disabled`）或显式传值（`disabled={true}`）。此规则用于统一布尔属性的写法。

默认使用 `"never"` 模式，推荐使用简写形式，即 `<input disabled />` 而非 `<input disabled={true} />`。注意 `disabled={false}` 不应简写，因为 `false` 值需要显式表达。

此规则提供自动修复。

## 选项

- `"never"`（默认）：禁止 `disabled={true}`，应使用简写 `disabled`
- `"always"`：禁止简写 `disabled`，应使用 `disabled={true}`

### "never"（默认）

## ❌ 错误示例

```tsx
const App = () => <input disabled={true} />
```

```tsx
const App = () => <input type="text" disabled={true} />
```

## ✅ 正确示例

```tsx
const App = () => <input disabled />
```

```tsx
// false 值不应简写
const App = () => <input disabled={false} />
```

```tsx
// 非布尔属性不受影响
const App = () => <input type="text" />
```

### "always"

## ❌ 错误示例

```tsx
const App = () => <input disabled />
```

## ✅ 正确示例

```tsx
const App = () => <input disabled={true} />
```

```tsx
const App = () => <input disabled={false} />
```

## 何时使用

当你希望统一团队中布尔属性的写法时，推荐启用此规则。此规则为纯 JSX 规则，不依赖 vitarx 框架。
