// Returns only the first line of the message so stack traces never reach the About dialog.
export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    const lineBreakIndex = error.message.indexOf('\n')
    const firstLine = lineBreakIndex === -1 ? error.message : error.message.slice(0, lineBreakIndex)
    return firstLine || error.name
  }
  if (typeof error === 'string') {
    return error
  }
  return 'Unknown error'
}
