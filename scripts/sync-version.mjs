/**
 * 版本号同步脚本 — 构建后执行。
 *
 * 职责边界：
 * - 读取 package.json 中的 version
 * - 将 dist/ 目录下所有 .js 和 .d.ts 文件中的 __VERSION__ 占位符替换为实际版本号
 *
 * 使用方式：node scripts/sync-version.mjs
 */

import { readdir, readFile, writeFile } from "node:fs/promises"
import { dirname, extname, join } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, "..")

/**
 * 读取 package.json 中的版本号。
 *
 * 解析 package.json 后校验 version 字段存在且为字符串，
 * 校验失败时抛出明确错误，避免后续替换逻辑使用 undefined。
 *
 * @returns 版本号字符串
 * @throws 当 package.json 缺少 version 字段或类型不正确时抛出
 */
async function readVersion() {
  const pkgPath = join(rootDir, "package.json")
  const pkgContent = await readFile(pkgPath, "utf-8")
  const pkg = JSON.parse(pkgContent)
  if (typeof pkg.version !== "string") {
    throw new Error("package.json 缺少 version 字段或类型不正确")
  }
  return pkg.version
}

/**
 * 递归收集目录下所有指定扩展名的文件。
 * @param dir - 目标目录
 * @param extensions - 允许的扩展名列表
 * @returns 文件绝对路径数组
 */
async function collectFiles(dir, extensions) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      const subFiles = await collectFiles(fullPath, extensions)
      files.push(...subFiles)
    } else if (extensions.includes(extname(entry.name))) {
      files.push(fullPath)
    }
  }

  return files
}

/**
 * 将文件内容中的占位符替换为版本号并写回。
 *
 * 仅当文件内容包含 __VERSION__ 占位符时才执行替换并写回，
 * 否则跳过写操作以避免无谓的磁盘 IO。
 *
 * @param filePath - 文件路径
 * @param version - 版本号
 * @returns 是否实际执行了替换
 */
async function replaceVersionInFile(filePath, version) {
  const content = await readFile(filePath, "utf-8")
  if (!content.includes("__VERSION__")) return false
  const updated = content.replaceAll("__VERSION__", version)
  await writeFile(filePath, updated, "utf-8")
  return true
}

/**
 * 主函数 — 同步版本号到 dist 目录。
 */
async function main() {
  const version = await readVersion()
  const distDir = join(rootDir, "dist")
  const files = await collectFiles(distDir, [".js", ".d.ts"])

  let replacedCount = 0
  for (const file of files) {
    // 仅在实际替换占位符时才计数，避免统计被跳过的文件
    if (await replaceVersionInFile(file, version)) {
      replacedCount++
    }
  }

  console.log(`[sync-version] 已将 ${replacedCount} 个文件中的 __VERSION__ 替换为 ${version}`)
}

main().catch((err) => {
  console.error("[sync-version] 同步失败:", err)
  process.exit(1)
})
