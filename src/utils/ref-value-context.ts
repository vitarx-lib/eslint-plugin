/**
 * 职责：判断 JSX 中显式读取引用值是否承担类型约束；不修改框架类型或模拟指令收窄。
 */
import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'
import type { RuleContext } from '@typescript-eslint/utils/ts-eslint'

/**
 * 读取 JSX 属性上下文
 *
 * 子节点表达式没有属性约束，保持原有自动解包提示。
 *
 * @param node - JSX 表达式容器
 * @returns 所属属性，不在属性内时为空
 */
function getAttribute(node: TSESTree.JSXExpressionContainer): TSESTree.JSXAttribute | null {
  return node.parent.type === AST_NODE_TYPES.JSXAttribute ? node.parent : null
}

/**
 * 判断是否为条件指令表达式
 *
 * 条件指令参与结构控制，允许显式取值，不强迫用户改变条件写法。
 *
 * @param node - JSX 表达式容器
 * @returns 是否应保留条件指令表达式
 */
export function isConditionalDirective(node: TSESTree.JSXExpressionContainer): boolean {
  const attribute = getAttribute(node)
  return (
    attribute?.name.type === AST_NODE_TYPES.JSXIdentifier &&
    (attribute.name.name === 'v-if' || attribute.name.name === 'v-else-if')
  )
}

/**
 * 判断属性是否属于组件
 *
 * 无类型信息时不能证明组件属性接受原始引用，保守保留显式取值。
 *
 * @param node - JSX 表达式容器
 * @returns 是否为组件属性
 */
function isComponentAttribute(node: TSESTree.JSXExpressionContainer): boolean {
  const name = getAttribute(node)?.parent.name
  return (
    name !== undefined && (name.type !== AST_NODE_TYPES.JSXIdentifier || /^[A-Z]/u.test(name.name))
  )
}

/**
 * 判断显式取值是否承担类型约束
 *
 * 比较引用的原始值类型与当前位置的流式类型，并检查属性能否接受整个引用。
 * 缺少类型服务时只对组件属性保守放行，不关闭原生属性和文本的冗余提示。
 *
 * @param context - 当前规则上下文
 * @param node - 直接包含引用 value 访问的 JSX 表达式
 * @returns 是否应保留显式取值
 */
export function needsExplicitRefValue(
  context: RuleContext<string, readonly unknown[]>,
  node: TSESTree.JSXExpressionContainer
): boolean {
  const services = context.sourceCode.parserServices
  if (!services?.program || !services.esTreeNodeToTSNodeMap) return isComponentAttribute(node)
  const expression = node.expression
  if (expression.type !== AST_NODE_TYPES.MemberExpression) return false
  const checker = services.program.getTypeChecker()
  const source = services.esTreeNodeToTSNodeMap.get(expression.object)
  const access = services.esTreeNodeToTSNodeMap.get(expression)
  const refType = checker.getTypeAtLocation(source)
  const property = checker.getPropertyOfType(refType, 'value')
  if (!property) return isComponentAttribute(node)
  const valueType = checker.getTypeOfSymbolAtLocation(property, source)
  const narrowedType = checker.getTypeAtLocation(access)
  if (!checker.isTypeAssignableTo(valueType, narrowedType)) return true
  const expectedType = getAttribute(node) ? checker.getContextualType(access) : undefined
  return expectedType !== undefined && !checker.isTypeAssignableTo(refType, expectedType)
}
