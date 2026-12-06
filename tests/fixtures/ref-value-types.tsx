/**
 * 职责：为规则测试提供真实 TypeScript 项目文件，并锁定框架的非空属性契约。
 */
import { ref, type RenderChild } from 'vitarx'

/**
 * 展示具有非空编号的数据
 *
 * 接口不接受可空数据，也不放宽为可空引用。
 *
 * @param props - 已确认存在的数据
 * @returns 编号视图
 */
function Card(props: { row: { id: string } }): RenderChild {
  return <span>{props.row.id}</span>
}

const row = ref<{ id: string } | null>(null)
const narrowed = row.value && <Card row={row.value} />
// 可空引用本身没有被收窄，必须继续拒绝，避免规则修复依赖放宽框架类型。
// @ts-expect-error 非空属性拒绝可空引用
const nullable = <Card row={row} />
// v-if 控制运行时分支，不为 TypeScript 提供属性之间的流式收窄。
// @ts-expect-error 条件指令不能将整个引用变为非空引用
const conditional = <Card v-if={row.value} row={row} />
void [narrowed, nullable, conditional]
