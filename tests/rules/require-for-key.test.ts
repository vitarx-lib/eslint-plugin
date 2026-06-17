import { createRuleTester } from "../test-utils.js"
import rule from "../../src/rules/require-for-key.js"

createRuleTester().run("require-for-key", rule, {
  valid: [
    // 有 key 属性（字符串形式）
    {
      code: `
        import { For, reactive } from 'vitarx'
        function App() {
          const items = reactive([{ id: 1, name: 'a' }])
          return <For each={items} key="id">{(item) => <div>{item.name}</div>}</For>
        }
      `
    },
    // 有 key 属性（函数形式）
    {
      code: `
        import { For, reactive } from 'vitarx'
        function App() {
          const items = reactive([{ id: 1, name: 'a' }])
          return <For each={items} key={(item) => item.id}>{(item) => <div>{item.name}</div>}</For>
        }
      `
    },
    // 非 vitarx 的 For 组件，不报错
    {
      code: `
        function For(props) { return props.children }
        function App() {
          return <For each={[1, 2]}>{(item) => <div>{item}</div>}</For>
        }
      `
    },
    // 未导入 For，不报错
    {
      code: `
        import { reactive } from 'vitarx'
        function App() {
          return <div>hello</div>
        }
      `
    },
    // 别名导入且有 key
    {
      code: `
        import { For as ForList, reactive } from 'vitarx'
        function App() {
          const items = reactive([{ id: 1 }])
          return <ForList each={items} key="id">{(item) => <div />}</ForList>
        }
      `
    },
    // For 组件有其他属性也有 key
    {
      code: `
        import { For, reactive } from 'vitarx'
        function App() {
          const items = reactive([{ id: 1 }])
          return (
            <For each={items} key="id" onEnter={() => {}}>
              {(item) => <div />}
            </For>
          )
        }
      `
    },
    // 命名空间导入且有 key
    {
      code: `
        import * as vx from 'vitarx'
        function App() {
          const items = vx.reactive([{ id: 1, name: 'a' }])
          return <vx.For each={items} key="id">{(item) => <div>{item.name}</div>}</vx.For>
        }
      `
    },
    // 命名空间导入（别名）且有 key
    {
      code: `
        import * as Vx from 'vitarx'
        function App() {
          const items = Vx.reactive([{ id: 1 }])
          return <Vx.For each={items} key="id">{(item) => <div />}</Vx.For>
        }
      `
    },
    // 非 vitarx 命名空间导入的 vx.For，不报错
    {
      code: `
        import * as vx from 'other-lib'
        function For(props) { return props.children }
        function App() {
          return <vx.For each={[1, 2]}>{(item) => <div>{item}</div>}</vx.For>
        }
      `
    },
    // 别名导入（For as F）且有 key
    {
      code: `
        import { For as F } from 'vitarx'
        function App() {
          return <F each={[]} key="id">{() => <div />}</F>
        }
      `
    }
  ],
  invalid: [
    // 缺少 key 属性
    {
      code: `
        import { For, reactive } from 'vitarx'
        function App() {
          const items = reactive([{ id: 1, name: 'a' }])
          return <For each={items}>{(item) => <div>{item.name}</div>}</For>
        }
      `,
      errors: [{ messageId: "missingKey" }]
    },
    // 别名导入缺少 key
    {
      code: `
        import { For as ForList, reactive } from 'vitarx'
        function App() {
          const items = reactive([{ id: 1 }])
          return <ForList each={items}>{(item) => <div />}</ForList>
        }
      `,
      errors: [{ messageId: "missingKey" }]
    },
    // 有其他属性但缺少 key
    {
      code: `
        import { For, reactive } from 'vitarx'
        function App() {
          const items = reactive([{ id: 1 }])
          return <For each={items} onEnter={() => {}}>{(item) => <div />}</For>
        }
      `,
      errors: [{ messageId: "missingKey" }]
    },
    // 自闭合标签缺少 key
    {
      code: `
        import { For, reactive } from 'vitarx'
        function App() {
          const items = reactive([{ id: 1 }])
          return <For each={items} children={(item) => <div />} />
        }
      `,
      errors: [{ messageId: "missingKey" }]
    },
    // 命名空间导入缺少 key
    {
      code: `
        import * as vx from 'vitarx'
        function App() {
          const items = vx.reactive([{ id: 1, name: 'a' }])
          return <vx.For each={items}>{(item) => <div>{item.name}</div>}</vx.For>
        }
      `,
      errors: [{ messageId: "missingKey" }]
    },
    // 命名空间导入（别名）缺少 key
    {
      code: `
        import * as Vx from 'vitarx'
        function App() {
          const items = Vx.reactive([{ id: 1 }])
          return <Vx.For each={items}>{(item) => <div />}</Vx.For>
        }
      `,
      errors: [{ messageId: "missingKey" }]
    },
    // 别名导入（For as F）缺少 key
    {
      code: `
        import { For as F } from 'vitarx'
        function App() {
          return <F each={[]}>{() => <div />}</F>
        }
      `,
      errors: [{ messageId: "missingKey" }]
    },
    // @vitarx/core 子包导入缺少 key
    {
      code: `
        import { For } from '@vitarx/core'
        function App() {
          return <For each={[]}>{() => <div />}</For>
        }
      `,
      errors: [{ messageId: "missingKey" }]
    }
  ]
})
