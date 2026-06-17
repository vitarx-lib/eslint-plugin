# jsx-one-expression-per-line

每行应只有一个 JSX 表达式

## 规则说明

此规则要求每行最多包含一个 JSX 表达式（JSX 元素或表达式容器）。同一行包含多个 JSX 表达式会降低代码可读性。

`allow` 选项控制是否允许非 JSX 表达式（纯文本、字符串/数字字面量）与其他表达式同行：

- `"non-jsx"`（默认）：允许非 JSX 表达式与文本同行，但 JSX 元素和非字面量表达式需独占一行
- `"always"`：允许所有内容同行（不检查）
- `"never"`：所有有内容的子元素都需独占一行

## 选项

```ts
type Options = {
  allow?: "always" | "never" | "non-jsx"
}
```

默认配置：`{ "allow": "non-jsx" }`

## ❌ 错误示例

### 默认（non-jsx）模式

```tsx
// 两个 JSX 元素在同一行
const el = (
  <div>
    <span>text</span>
    <span>text2</span>
  </div>
)

// JSX 元素与非字面量表达式同行
const el = (
  <div>
    <span />
    {variable}
  </div>
)
```

### never 模式

```tsx
// 文本与 JSX 元素同行
const el = (
  <div>
    text <span />
  </div>
)

// 两个字符串字面量同行
const el = (
  <div>
    {"a"}
    {"b"}
  </div>
)
```

## ✅ 正确示例

### 默认（non-jsx）模式

```tsx
// 每个 JSX 元素独占一行
const el = (
  <div>
    <span>text</span>
    <span>text2</span>
  </div>
)

// 文本与变量可同行
const el = <div>text {variable}</div>

// 字符串字面量可同行
const el = (
  <div>
    {"text"}
    {"text2"}
  </div>
)
```

### always 模式

```tsx
// 允许所有内容同行
const el = (
  <div>
    <span>text</span>
    <span>text2</span>
  </div>
)
```

## 何时使用

当你希望保持 JSX 代码每行一个表达式的清晰结构时，推荐启用此规则。默认的 `non-jsx` 模式允许文本和字面量与表达式同行，但要求 JSX 元素独占一行，在可读性和灵活性之间取得平衡。
