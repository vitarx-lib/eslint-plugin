# jsx-indent

JSX 缩进规范

## 规则说明

JSX 元素的子元素应当保持正确的缩进。此规则检查 `JSXElement` 和 `JSXFragment` 的子元素缩进是否符合预期，默认使用 2 个空格缩进。

**检测范围**：仅检查 `JSXElement` 和 `JSXText` 类型的子元素，跳过表达式容器等其他类型。

## 选项

支持数字形式和对象形式两种配置：

| 选项                       | 类型       | 默认值  | 说明               |
| -------------------------- | ---------- | ------- | ------------------ |
| `indentMode`               | `2` \| `4` | `2`     | 缩进空格数         |
| `indentLogicalExpressions` | boolean    | `false` | 是否缩进逻辑表达式 |
| `ignoreTernaryOperator`    | boolean    | `false` | 是否忽略三元运算符 |

### 配置示例

```json
// 数字形式
"vitarx/jsx-indent": ["error", 2]

// 对象形式
"vitarx/jsx-indent": ["error", { "indentMode": 4 }]
```

## ❌ 错误示例

```tsx
<div>
  <span>text</span>
  <span>text2</span>
</div>
```

```tsx
<div>
  <span>text</span>
</div>
```

## ✅ 正确示例

```tsx
<div>
  <span>text</span>
  <span>text2</span>
</div>
```

```tsx
// 4 空格缩进
<div>
  <span>text</span>
</div>
```

```tsx
// Fragment
<>
  <div>text</div>
</>
```

## 何时使用

当团队希望统一 JSX 代码的缩进风格时启用此规则。此规则可自动修复。
