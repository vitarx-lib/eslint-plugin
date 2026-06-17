# jsx-no-duplicate-props

禁止重复的 JSX 属性

## 规则说明

在 JSX 中，如果同一属性被声明多次，只有最后一个会生效，前面的会被静默覆盖。这通常是复制粘贴错误，可能导致难以排查的 bug。

此规则会检测 JSX 元素中是否存在重复声明的属性名，并报告重复项。此规则不提供自动修复，因为需要开发者决定保留哪个值。

## ❌ 错误示例

```tsx
const App = () => <Comp a={1} a={2} />
```

```tsx
// 间隔其他属性的重复
const App = () => <Comp a={1} b={2} a={3} />
```

```tsx
// 多个重复属性
const App = () => <Comp a={1} a={2} b={3} b={4} />
```

```tsx
// 原生元素重复属性
const App = () => <input type="text" type="password" />
```

## ✅ 正确示例

```tsx
const App = () => <Comp a={1} b={2} />
```

```tsx
const App = () => <input type="text" id="a" />
```

## 何时使用

当你希望避免因属性重复声明导致的意外覆盖问题时，推荐启用此规则。此规则为纯 JSX 规则，不依赖 vitarx 框架。
