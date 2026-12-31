import type { AboutState } from '../AboutState/AboutState.ts'
import type { ViewModel } from '../ViewModel/ViewModel.ts'
import * as AboutStrings from '../AboutStrings/AboutStrings.ts'

export const createViewModel = (state: AboutState): ViewModel => {
  const okMessage = AboutStrings.ok()
  const copyMessage = AboutStrings.copy()
  const closeMessage = AboutStrings.closeDialog()
  const { isError, lines, productName } = state
  return {
    closeMessage,
    copyMessage,
    infoMessage: isError ? AboutStrings.error() : AboutStrings.info(),
    isError,
    lines,
    okMessage,
    productName: isError ? AboutStrings.loadError() : productName,
  }
}
