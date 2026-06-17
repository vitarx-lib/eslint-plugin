# jsx-props-no-multi-spaces

禁止 JSX 属性间有多余空格

## 规则说明

在 JSX 中，属性之间应仅使用单个空格分隔。多余空格不影响功能但降低代码整洁度。

此规则会检测相邻属性之间（以及标签名与第一个属性之间）是否存在两个或更多连续空格，并提供自动修复将其压缩为单个空格。

## ❌ 错误示例

```tsx
const App = () => <Comp prop1={1} />
```

```tsx
const App = () => <Comp prop1={1} prop2={2} />
```

```tsx
const App = () => <Comp a={1} b={2} c={3} />
```

## ✅ 正确示例

```tsx
const App = () => <Comp prop1={1} prop2={2} />
```

```tsx
const App = () => <Comp a={1} b={2} c={3} />
```

```tsx
// 单属性或无属性不受影响
const App = () => <Comp prop1={1} />
```

## 何时使用

当你希望保持 JSX 属性间距的一致性，避免多余空格造成的视觉噪音时，推荐启用此规则。此规则为纯 JSX 规则，不依赖 vitarx 框架。
