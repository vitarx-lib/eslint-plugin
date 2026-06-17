# jsx-pascal-case

组件名应为 PascalCase 格式

## 规则说明

在 JSX 中，自定义组件名应使用 PascalCase（首字母大写的驼峰命名），以区分原生 HTML 标签（全小写）。这是 JSX 社区的通用约定。

此规则会检测所有非原生 HTML 标签（名称中包含大写字母或非字母字符）的组件名，检查其是否符合 PascalCase 规范。

**注意**：原生 HTML 标签（如 `div`、`span`、`input`，即全小写字母组成的名称）不会被检查。此规则不提供自动修复，因为重命名需要上下文信息。

## ❌ 错误示例

```tsx
// 小写开头的驼峰命名
const App = () => <myComponent />
```

```tsx
// 包含下划线
const App = () => <my_component />
```

```tsx
// 大写开头但包含下划线
const App = () => <My_Component />
```

```tsx
// 包含连字符
const App = () => <my-component />
```

## ✅ 正确示例

```tsx
const App = () => <MyComponent />
```

```tsx
const App = () => <App />
```

```tsx
// 原生 HTML 标签不检查
const App = () => <div />
```

```tsx
// 数字可以出现在非首字符位置
const App = () => <Component2 />
```

## 何时使用

当你希望统一组件命名风格，遵循 JSX 社区的 PascalCase 约定时，推荐启用此规则。此规则为纯 JSX 规则，不依赖 vitarx 框架。
