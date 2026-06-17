# jsx-max-props-per-line

限制 JSX 每行最大属性数量

## 规则说明

此规则用于限制 JSX 元素每行的最大属性数量。当属性跨多行书写时，每行属性过多会降低代码可读性。

默认配置为 `{ maximum: 1, when: "multiline" }`，即多行书写时每行最多 1 个属性。

## 选项

```ts
type Options = {
  // 每行最大属性数，默认 1
  maximum?: number
  // 检查时机，默认 "multiline"
  when?: "always" | "multiline"
}
```

- `maximum`：每行允许的最大属性数，最小为 1，默认 1
- `when`：
  - `"multiline"`（默认）：仅当属性跨多行时检查
  - `"always"`：总是检查

默认配置：

```json
{ "maximum": 1, "when": "multiline" }
```

## ❌ 错误示例

### 默认配置

```tsx
// 多行时第一行有 2 个属性（超过 1）
const el = <Comp prop1={1} prop2={2} prop3={3} />
```

### when: "always"

```tsx
// 单行 2 个属性超过 1
const el = <Comp prop1={1} prop2={2} />
```

### maximum: 2

```tsx
// 多行时一行有 3 个属性（超过 2）
const el = <Comp prop1={1} prop2={2} prop3={3} prop4={4} />
```

## ✅ 正确示例

### 默认配置

```tsx
// 单行不检查
const el = <Comp prop1={1} prop2={2} />

// 多行每行 1 个属性
const el = <Comp prop1={1} prop2={2} />
```

### maximum: 2

```tsx
// 多行每行最多 2 个属性
const el = <Comp prop1={1} prop2={2} prop3={3} />
```

## 何时使用

当你希望限制每行属性数量以保持代码整洁时，推荐启用此规则。默认的 `multiline` 模式仅在属性跨多行时检查，不影响单行写法。
