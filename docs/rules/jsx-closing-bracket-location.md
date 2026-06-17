# jsx-closing-bracket-location

JSX 闭合括号位置一致性

## 规则说明

当 JSX 元素的属性跨越多行时，闭合括号（`>` 或 `/>`）的位置应当保持一致。此规则默认要求闭合括号与开始标签的行首对齐（`line-aligned`）。

**检测范围**：仅当属性跨多行时检查（最后一个属性的行号与开始标签行号不同）。单行属性标签不检查。

## 选项

支持以下四种位置策略，可通过字符串或对象形式配置：

- `"line-aligned"`（默认）：闭合括号在新行，与开始标签所在行的行首对齐
- `"tag-aligned"`：闭合括号与开始标签的 `<` 对齐
- `"after-props"`：闭合括号紧跟最后一个属性之后（同一行）
- `"props-aligned"`：闭合括号在新行，与第一个属性对齐

### 配置形式

```json
// 字符串形式
"vitarx/jsx-closing-bracket-location": ["error", "line-aligned"]

// 对象形式
"vitarx/jsx-closing-bracket-location": ["error", { "location": "line-aligned" }]
```

## ❌ 错误示例

```tsx
<Comp prop1={1} prop2={2}>
  content
</Comp>
```

```tsx
<Comp prop1={1} prop2={2} />
```

## ✅ 正确示例

```tsx
<Comp prop1={1} prop2={2}>
  content
</Comp>
```

```tsx
<Comp prop1={1} prop2={2} />
```

```tsx
// 单行属性不受此规则约束
const el = <Comp prop={1}>content</Comp>
```

## 何时使用

当团队希望统一多行 JSX 元素的闭合括号位置风格时启用此规则。此规则可自动修复。
