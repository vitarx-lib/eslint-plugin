# jsx-sort-props

JSX 属性应按字母序排列

## 规则说明

JSX 元素的属性应按字母序排列，以提升代码可读性和可维护性。此规则会检查 `JSXAttribute` 类型属性的排列顺序，跳过 `JSXSpreadAttribute`（`{...props}`）。

## 选项

| 选项                   | 类型    | 默认值  | 说明                                     |
| ---------------------- | ------- | ------- | ---------------------------------------- |
| `noSortAlphabetically` | boolean | `false` | 为 `true` 时禁用字母序排序检查           |
| `ignoreCase`           | boolean | `true`  | 是否忽略大小写进行排序                   |
| `reservedFirst`        | boolean | `false` | 为 `true` 时将 `key`、`ref` 属性排在最前 |

### 配置示例

```json
// 默认配置
"vitarx/jsx-sort-props": "error"

// 自定义配置
"vitarx/jsx-sort-props": ["error", {
  "ignoreCase": false,
  "reservedFirst": true
}]
```

## ❌ 错误示例

```tsx
const el = <Comp z={1} a={2} b={3} />
```

```tsx
const el = <Comp z={1} a={2} b={3} />
```

## ✅ 正确示例

```tsx
const el = <Comp a={2} b={3} z={1} />
```

```tsx
const el = <Comp a={2} b={3} z={1} />
```

```tsx
// reservedFirst: true 时，key 和 ref 排在最前
const el = <Comp key={1} ref={2} a={3} b={4} />
```

## 何时使用

当团队希望统一 JSX 属性的排列顺序时启用此规则。此规则可自动修复，会保留属性间的空格和换行格式。
