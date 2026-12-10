import { CliError } from './errors'
import { run } from './program'

run(process.argv.slice(2)).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`[works] ${message}`)
  process.exitCode = error instanceof CliError ? error.exitCode : 1
})
