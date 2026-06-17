# jsx-self-closing-comp

无子元素的 JSX 元素应自闭合

## 规则说明

在 JSX 中，没有子内容的元素应使用自闭合形式 `<Comp />`，而非 `<Comp></Comp>`。这样可以减少不必要的闭合标签，使代码更简洁。

此规则会检测所有非自闭合且子节点为空或仅包含空白文本的 JSX 元素，并提供自动修复。

**注意**：有实际子内容（文本、子元素、表达式等）的元素不会被标记。

## ❌ 错误示例

```tsx
const App = () => <div></div>
```

```tsx
const App = () => <MyComponent></MyComponent>
```

```tsx
const App = () => <div className="foo"></div>
```

```tsx
// 仅包含空白文本的元素也应自闭合
const App = () => <div> </div>
```

## ✅ 正确示例

```tsx
const App = () => <div />
```

```tsx
const App = () => <MyComponent />
```

```tsx
// 有子内容的元素保持原样
const App = () => <div>content</div>
```

```tsx
const App = () => <div>{value}</div>
```

## 何时使用

当你希望统一 JSX 空元素的写法，避免无意义的闭合标签时，推荐启用此规则。此规则为纯 JSX 规则，不依赖 vitarx 框架。
