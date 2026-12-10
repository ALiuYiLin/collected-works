import { spawn } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const args = process.argv.slice(2)
const mode = args[0] || 'development'

let worksDir
let baseDir = '.'

for (let index = 1; index < args.length; index += 1) {
  const arg = args[index]

  if (arg === '--worksDir' || arg === '--works-dir') {
    worksDir = args[index + 1]
    index += 1
    continue
  }

  if (arg.startsWith('--worksDir=') || arg.startsWith('--works-dir=')) {
    worksDir = arg.slice(arg.indexOf('=') + 1)
    continue
  }

  if (arg === '--base') {
    baseDir = args[index + 1] ?? baseDir
    index += 1
  }
}

if (mode === 'dev-local' && !worksDir) {
  console.error('[dev] 本地模式需要指定数据目录：pnpm dev:local --worksDir <dir>（仓库根用 ./works，web/ 下用 ../works）')
  process.exit(1)
}

const env = { ...process.env }
if (worksDir) env.WORKS_DIR = resolve(baseDir, worksDir)

const viteBin = join(webRoot, 'node_modules', 'vite', 'bin', 'vite.js')
const child = spawn(process.execPath, [viteBin, '--mode', mode], { stdio: 'inherit', env })
child.on('exit', (code) => process.exit(code ?? 0))
