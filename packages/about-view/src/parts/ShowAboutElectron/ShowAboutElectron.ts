import type { Config } from '../LoadConfig/LoadConfig.ts'
import * as AboutStrings from '../AboutStrings/AboutStrings.ts'
import * as ClipBoard from '../ClipBoard/ClipBoard.ts'
import * as ElectronDialog from '../ElectronDialog/ElectronDialog.ts'
import * as ElectronMessageBoxType from '../ElectronMessageBoxType/ElectronMessageBoxType.ts'
import * as GetAboutDetailString from '../GetAboutDetailString/GetAboutDetailString.ts'
import * as GetErrorMessage from '../GetErrorMessage/GetErrorMessage.ts'
import * as GetWindowId from '../GetWindowId/GetWindowId.ts'
import * as LoadConfig from '../LoadConfig/LoadConfig.ts'

const showLoadError = async (error: unknown): Promise<void> => {
  await ElectronDialog.showMessageBox({
    buttons: [AboutStrings.ok()],
    detail: GetErrorMessage.getErrorMessage(error),
    message: AboutStrings.loadError(),
    title: AboutStrings.loadError(),
    type: ElectronMessageBoxType.Error,
  })
}

const loadConfigOrShowError = async (): Promise<Config | undefined> => {
  try {
    return await LoadConfig.loadConfig()
  } catch (error) {
    await showLoadError(error)
    return undefined
  }
}

export const showAboutElectron = async (): Promise<void> => {
  const config = await loadConfigOrShowError()
  if (!config) {
    return
  }
  const [windowId, detail] = await Promise.all([GetWindowId.getWindowId(), GetAboutDetailString.getDetailString(config)])
  const { productName } = config
  const options = {
    buttons: [AboutStrings.copy(), AboutStrings.ok()],
    detail,
    message: productName,
    productName,
    title: productName,
    type: ElectronMessageBoxType.Info,
    windowId,
  }
  const index = await ElectronDialog.showMessageBox(options)
  switch (index) {
    case 0:
      await ClipBoard.writeText(detail)
      break
    default:
      break
  }
}
