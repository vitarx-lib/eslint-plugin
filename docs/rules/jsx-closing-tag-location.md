# jsx-closing-tag-location

JSX 闭合标签应与开始标签对齐

## 规则说明

JSX 元素的闭合标签（`</Comp>`）应当与其开始标签（`<Comp>`）保持相同的缩进。当开始标签和闭合标签不在同一行时，此规则会检查两者的缩进是否一致。

**检测范围**：仅检测有闭合标签的 JSX 元素（非自闭合），且开始标签与闭合标签不在同一行时才检查。

## ❌ 错误示例

```tsx
<Comp>content</Comp>
```

```tsx
const el = <Comp>content</Comp>
```

## ✅ 正确示例

```tsx
<Comp>content</Comp>
```

```tsx
const el = <Comp>content</Comp>
```

```tsx
// 单行元素不受此规则约束
const el = <Comp>content</Comp>
```

## 何时使用

当团队希望保持 JSX 元素开始标签与闭合标签的缩进对称时启用此规则。此规则可自动修复。
