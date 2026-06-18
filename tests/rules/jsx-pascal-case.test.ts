/**
 * jsx-pascal-case 规则测试模块。
 */

import rule from '../../src/rules/jsx-pascal-case.js'
import { createRuleTester } from '../test-utils.js'

const ruleTester = createRuleTester()

ruleTester.run('jsx-pascal-case', rule, {
  valid: [
    // 原生 HTML 标签（小写）不检查
    'const App = () => <div />',
    'const App = () => <span />',
    "const App = () => <input type='text' />",
    // 原生 HTML 标签含数字（h1-h6）不检查
    'const App = () => <h1>title</h1>',
    'const App = () => <h3>subtitle</h3>',
    'const App = () => <h6>small</h6>',
    // 符合 PascalCase 的组件名
    'const App = () => <MyComponent />',
    'const App = () => <App />',
    'const App = () => <Component2 />',
    // 带属性的 PascalCase 组件
    "const App = () => <MyComponent prop='value' />",
    // 成员表达式组件（JSXMemberExpression）不检查
    'const App = () => <Obj.Property />',
    // 嵌套成员表达式组件不检查
    'const App = () => <Foo.Bar.Baz />',
    // 命名空间组件（JSXNamespacedName）不检查
    'const App = () => <ns:Component />',
    // 全大写组件名符合 PascalCase
    'const App = () => <ABC />',
    // 单字母大写组件名符合 PascalCase
    'const App = () => <A />',
    // 成员表达式组件带属性不检查
    "const App = () => <Obj.Property prop='value' />"
  ],
  invalid: [
    // 小写开头的驼峰命名（非原生标签）
    {
      code: 'const App = () => <myComponent />',
      errors: [{ messageId: 'pascalCase', data: { name: 'myComponent' } }]
    },
    // 包含下划线的命名
    {
      code: 'const App = () => <my_component />',
      errors: [{ messageId: 'pascalCase', data: { name: 'my_component' } }]
    },
    // 大写开头但包含下划线
    {
      code: 'const App = () => <My_Component />',
      errors: [{ messageId: 'pascalCase', data: { name: 'My_Component' } }]
    },
    // 包含连字符的命名
    {
      code: 'const App = () => <my-component />',
      errors: [{ messageId: 'pascalCase', data: { name: 'my-component' } }]
    },
    // 大写开头但包含连字符
    {
      code: 'const App = () => <My-Component />',
      errors: [{ messageId: 'pascalCase', data: { name: 'My-Component' } }]
    }
  ]
})
