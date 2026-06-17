# jsx-first-prop-new-line

多行属性时第一个属性应换行

## 规则说明

当 JSX 元素有多个属性且跨多行书写时，第一个属性应换行到新的一行，以保持一致的代码风格。

此规则支持四种策略：

- `"multiline-multiprop"`（默认）：当有多个属性且跨多行时，第一个属性应换行
- `"multiline"`：当元素跨多行时，第一个属性应换行
- `"always"`：第一个属性总是应换行
- `"never"`：第一个属性不应换行（应与标签名在同一行）

## 选项

```ts
type Options = "always" | "never" | "multiline" | "multiline-multiprop"
```

默认配置：`"multiline-multiprop"`

## ❌ 错误示例

### 默认（multiline-multiprop）模式

```tsx
// 多行多属性时第一个属性未换行
const el = <Comp prop1={1} prop2={2} />
```

### always 模式

```tsx
// 第一个属性应在换行后
const el = <Comp prop1={1} />
```

### never 模式

```tsx
// 第一个属性应与标签名同行
const el = <Comp prop1={1} />
```

## ✅ 正确示例

### 默认（multiline-multiprop）模式

```tsx
// 多行时第一个属性换行
const el = <Comp prop1={1} prop2={2} />

// 单行不检查
const el = <Comp prop1={1} prop2={2} />

// 单属性不检查
const el = <Comp prop1={1} />
```

### never 模式

```tsx
const el = <Comp prop1={1} prop2={2} />
```

## 何时使用

当你希望统一多行 JSX 元素的属性书写风格时，推荐启用此规则。默认的 `multiline-multiprop` 模式会在属性跨多行时要求第一个属性换行，使代码结构更清晰。
