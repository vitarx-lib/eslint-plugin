# valid-v-bind

校验 v-bind 的值必须是对象或 [对象, 排除数组] 格式

## 规则说明

在 vitarx 框架中，`v-bind` 用于批量绑定属性，其值必须是对象。数组形式 `[对象, 排除数组]` 用于指定要排除的属性名，第二项必须是字符串数组。

此规则只检查**字面量**值，对变量、方法调用、成员访问等无法确定类型的情况不报错。

### 检测规则

1. `v-bind="string"` — 直接字符串字面量，报错
2. `v-bind={123}` — 数字字面量，报错
3. `v-bind={null}` — null 字面量，报错
4. `v-bind={[obj, "exclude"]}` — 数组第二项是字符串字面量，报错
5. `v-bind={[obj, 123]}` — 数组第二项是数字字面量，报错
6. `v-bind={someVar}` — 变量，不报错
7. `v-bind={getAttrs()}` — 函数调用，不报错
8. `v-bind={[obj, excludeList]}` — 数组第二项是变量，不报错

## ❌ 错误示例

```tsx
// 数字字面量
const el = <input v-bind={123} />

// 字符串字面量
const el = <input v-bind={"string"} />

// 直接字符串
const el = <input v-bind="string" />

// 数组第二项不是数组
const attrs = { id: "a" }
const el = <input v-bind={[attrs, "exclude"]} />

// 数组第二项是数字
const attrs = { id: "a" }
const el = <input v-bind={[attrs, 123]} />
```

## ✅ 正确示例

```tsx
// 变量
const attrs = { id: "a" }
const el = <input v-bind={attrs} />

// 函数调用
const el = <input v-bind={getAttrs()} />

// 成员访问
const config = { attrs: {} }
const el = <input v-bind={config.attrs} />

// 数组形式，第二项是数组字面量
const attrs = { id: "a" }
const el = <input v-bind={[attrs, ["id"]]} />

// 数组形式，第二项是变量
const attrs = { id: "a" }
const excludeList = ["id"]
const el = <input v-bind={[attrs, excludeList]} />
```

## 何时使用

当你在 vitarx 项目中使用 `v-bind` 批量绑定属性时，推荐启用此规则以避免传入非对象值或格式错误的数组形式。
