import { DialogWorker } from '@lvce-editor/rpc-registry'
import * as GetWindowId from '../GetWindowId/GetWindowId.ts'

export const showMessageBox = async (options: Readonly<Record<string, unknown>>): Promise<number> => {
  const windowId = await GetWindowId.getWindowId()
  const finalOptions = {
    ...options,
    windowId,
  }
  return DialogWorker.invoke('ElectronDialog.showMessageBox', finalOptions)
}
