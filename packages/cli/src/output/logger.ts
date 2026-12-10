export function emit(value: unknown, json: boolean): void {
  console.log(json ? JSON.stringify(value, null, 2) : value)
}

export function printLine(message: string): void {
  console.log(message)
}
