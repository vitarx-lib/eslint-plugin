# jsx-tag-spacing

统一 JSX 标签内的空格规范，自闭合标签 /> 前应有一个空格

## 规则说明

此规则用于统一 JSX 标签内的空格风格。默认情况下，自闭合标签的 `/>` 前应有一个空格。

### beforeSelfClosing 选项

控制自闭合标签 `/>` 前的空格：

- `"always"`（默认）：`/>` 前应有一个空格，如 `<Comp />`
- `"never"`：`/>` 前不应有空格，如 `<Comp/>`
- `"allow"`：不检查

## 选项

```ts
type Options = {
  beforeSelfClosing?: "always" | "never" | "allow"
  afterOpening?: "always" | "never" | "allow"
  closingSlash?: "always" | "never" | "allow"
}
```

默认配置：

```json
{ "beforeSelfClosing": "always", "afterOpening": "allow", "closingSlash": "allow" }
```

## ❌ 错误示例

### 默认（always）模式

```tsx
// /> 前缺少空格
const el = <Comp />

// 带属性时缺少空格
const el = <Comp prop={1} />
```

### never 模式

```tsx
// /> 前有多余空格
const el = <Comp />
```

## ✅ 正确示例

### 默认（always）模式

```tsx
const el = <Comp />
const el = <Comp prop={1} />
const el = <Comp></Comp>
```

### never 模式

```tsx
const el = <Comp />
const el = <Comp prop={1} />
```

## 何时使用

当你希望统一自闭合标签的空格风格时，推荐启用此规则。默认的 `always` 模式会确保所有自闭合标签的 `/>` 前都有一个空格。
