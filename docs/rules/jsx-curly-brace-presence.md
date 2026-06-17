# jsx-curly-brace-presence

统一 JSX 中花括号的使用，移除字符串/数字字面量上不必要的花括号

## 规则说明

在 JSX 中，字符串字面量和数字字面量无需用花括号包裹。多余的花括号会降低代码可读性，统一花括号使用风格有助于团队协作。

此规则支持两种模式：

- `"never"`（默认）：字符串/数字字面量不应使用花括号包裹
- `"always"`：字符串字面量应使用花括号包裹

## 选项

```ts
type Options = {
  // 属性值的花括号策略，默认 "never"
  props?: "always" | "never"
  // 子元素的花括号策略，默认 "never"
  children?: "always" | "never"
}
```

默认配置：

```json
{ "props": "never", "children": "never" }
```

## ❌ 错误示例

### 默认（never）模式

```tsx
// 属性值中字符串字面量的多余花括号
const el = <Comp prop={"value"} />

// 属性值中数字字面量的多余花括号
const el = <Comp prop={42} />

// 子元素中数字字面量的多余花括号
const el = <Comp>{42}</Comp>

// 子元素中字符串字面量的多余花括号
const el = <Comp>{"text"}</Comp>
```

### always 模式

```tsx
// 属性值字符串缺少花括号
const el = <Comp prop="value" />

// 子元素文本缺少花括号
const el = <Comp>text</Comp>
```

## ✅ 正确示例

### 默认（never）模式

```tsx
// 属性值直接使用字符串
const el = <Comp prop="value" />

// 变量表达式保留花括号
const el = <Comp prop={variable} />

// 子元素为变量时保留花括号
const el = <Comp>{variable}</Comp>

// 子元素为纯文本
const el = <Comp>text</Comp>
```

### always 模式

```tsx
const el = <Comp prop={"value"} />
const el = <Comp>{"text"}</Comp>
```

## 何时使用

当你希望统一 JSX 中花括号的使用风格时，推荐启用此规则。默认的 `never` 模式可以移除字面量上多余的花括号，使代码更简洁。
