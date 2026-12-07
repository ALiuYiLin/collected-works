import { run } from './cli'

run(process.argv.slice(2)).catch((error: unknown) => {
  console.error(`[works] ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
})
