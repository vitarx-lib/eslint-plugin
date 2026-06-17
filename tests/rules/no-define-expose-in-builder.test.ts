import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/no-define-expose-in-builder.js"

createRuleTester().run("no-define-expose-in-builder", rule, {
  valid: [
    // 普通函数组件中使用 defineExpose
    `import { defineExpose } from 'vitarx'
    function MyComponent() {
      defineExpose({ method: () => {} })
      return null
    }`,

    // 箭头函数组件中使用 defineExpose
    `import { defineExpose } from 'vitarx'
    const MyComponent = () => {
      defineExpose({ method: () => {} })
      return null
    }`,

    // builder 回调中嵌套函数内调用 defineExpose 不应报告
    `import { builder, defineExpose } from 'vitarx'
    const MyComponent = builder((props) => {
      const handler = () => {
        defineExpose({ method: () => {} })
      }
      return null
    })`,

    // builder 回调中不调用 defineExpose
    `import { builder } from 'vitarx'
    const MyComponent = builder((props) => {
      return null
    })`,

    // 在 builder 外部调用 defineExpose
    `import { builder, defineExpose } from 'vitarx'
    defineExpose({ method: () => {} })
    const MyComponent = builder((props) => {
      return null
    })`,

    // 命名空间导入：普通函数组件中使用
    `import * as vx from 'vitarx'
    function MyComponent() {
      vx.defineExpose({ method: () => {} })
      return null
    }`,

    // builder 回调中的嵌套 builder 的回调内调用 defineExpose
    // 内层 builder 的回调是直接作用域，应报告 —— 此用例放在 invalid
    // 这里测试：外层 builder 回调中的嵌套普通函数内调用不报告
    `import { builder, defineExpose } from 'vitarx'
    const Outer = builder((props) => {
      function inner() {
        defineExpose({ method: () => {} })
      }
      return null
    })`,

    // 非 vitarx 的 defineExpose 不报告
    `import { builder } from 'vitarx'
    import { defineExpose } from 'other-lib'
    const MyComponent = builder((props) => {
      defineExpose({ method: () => {} })
      return null
    })`,

    // 别名导入：普通函数组件中使用 defineExpose（合法）
    `import { builder as b, defineExpose as de } from 'vitarx'
    function MyComponent() {
      de({ method: () => {} })
      return null
    }`
  ],
  invalid: [
    // builder 回调中直接调用 defineExpose
    {
      code: `import { builder, defineExpose } from 'vitarx'
      const MyComponent = builder((props) => {
        defineExpose({ method: () => {} })
        return null
      })`,
      errors: [{ messageId: "noDefineExposeInBuilder" }]
    },
    // builder 回调（无参数）中直接调用 defineExpose
    {
      code: `import { builder, defineExpose } from 'vitarx'
      const MyComponent = builder(() => {
        defineExpose({ method: () => {} })
        return null
      })`,
      errors: [{ messageId: "noDefineExposeInBuilder" }]
    },
    // 命名空间导入
    {
      code: `import * as vx from 'vitarx'
      const MyComponent = vx.builder(() => {
        vx.defineExpose({ method: () => {} })
        return null
      })`,
      errors: [{ messageId: "noDefineExposeInBuilder" }]
    },
    // 别名导入
    {
      code: `import { builder as b, defineExpose as de } from 'vitarx'
      const MyComponent = b(() => {
        de({ method: () => {} })
        return null
      })`,
      errors: [{ messageId: "noDefineExposeInBuilder" }]
    },
    // 嵌套 builder：内层 builder 回调中的 defineExpose 应报告
    {
      code: `import { builder, defineExpose } from 'vitarx'
      const Outer = builder((props) => {
        const Inner = builder(() => {
          defineExpose({ method: () => {} })
          return null
        })
        return null
      })`,
      errors: [{ messageId: "noDefineExposeInBuilder" }]
    },
    // 别名导入：builder 回调中调用 defineExpose
    {
      code: `import { builder as b, defineExpose as de } from 'vitarx'
      b(() => {
        de({})
      })`,
      errors: [{ messageId: "noDefineExposeInBuilder" }]
    }
  ]
})
