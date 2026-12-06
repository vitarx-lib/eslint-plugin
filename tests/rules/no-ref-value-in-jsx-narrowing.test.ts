/**
 * 职责：验证可空引用、联合类型收窄与条件指令不会被冗余 value 规则误报。
 */
import { RuleTester } from '@typescript-eslint/rule-tester'
import { fileURLToPath } from 'node:url'
import rule from '../../src/rules/no-ref-value-in-jsx.js'
import { createRuleTester } from '../test-utils.js'

const filename = fileURLToPath(new URL('../fixtures/ref-value-types.tsx', import.meta.url))
const root = fileURLToPath(new URL('../../', import.meta.url))
const prelude = `
  import { ref, shallowRef, computed, type RenderChild } from 'vitarx'
  interface Row { id: string }
  function Card(props: { row: Row }): RenderChild { return <span>{props.row.id}</span> }
`

// 复用测试工具初始化 Vitest 生命周期，再为本组启用真实类型服务。
createRuleTester()
const typedTester = new RuleTester({
  languageOptions: {
    parserOptions: { projectService: true, tsconfigRootDir: root, ecmaFeatures: { jsx: true } }
  }
})

typedTester.run('no-ref-value-in-jsx 类型收窄', rule, {
  valid: [
    `const row = ref<Row | null>(null); const view = row.value && <Card row={row.value} />`,
    `const row = shallowRef<Row>(); const view = row.value ? <Card row={row.value} /> : null`,
    `const row = computed<Row | null>(() => null); function view() {
       if (!row.value) return null; return <Card row={row.value} />
     }`,
    `const status = ref<'ready' | 'waiting'>('ready');
     function Badge(props: { status: 'ready' }): RenderChild { return <span /> }
     const view = status.value === 'ready' && <Badge status={status.value} />`,
    `const row = ref<Row | null>(null); const view = <Card v-if={row.value} row={row} />`,
    `const row = ref<Row | null>(null); const view = <Card v-if={row.value} row={row.value} />`,
    `const row = ref<Row | null>(null); const view = <Card v-else-if={row.value} row={row} />`,
    `const row = ref<Row | null>(null); const view =
       <><Card v-if={row.value} row={row} /><span v-else>无数据</span></>`
  ].map((code) => ({ filename, code: prelude + code })),
  invalid: [
    `const count = ref(0); const view = <div>{count.value}</div>`,
    `const row = ref<Row>({ id: '1' }); const view = <Card row={row.value} />`,
    `const guard = ref<Row | null>(null); const row = ref<Row>({ id: '1' });
     const view = guard.value && <Card row={row.value} />`
  ].map((code) => ({
    filename,
    code: prelude + code,
    errors: [{ messageId: 'noValueInJsx' as const }]
  }))
})

createRuleTester().run('no-ref-value-in-jsx 无类型信息与条件指令', rule, {
  valid: [
    `import { ref } from 'vitarx'; const row = ref(null);
     const view = row.value && <Card row={row.value} />`,
    `import { ref } from 'vitarx'; const row = ref(null);
     const view = <Card v-if={row.value} row={row} />`,
    `import { ref } from 'vitarx'; const row = ref(null);
     const view = <Card v-else-if={row.value} row={row} />`
  ],
  invalid: [
    {
      code: `import { ref } from 'vitarx'; const count = ref(0); const view = <div title={count.value} />`,
      errors: [{ messageId: 'noValueInJsx' }]
    }
  ]
})
