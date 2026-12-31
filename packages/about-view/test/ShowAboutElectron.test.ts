import { expect, test } from '@jest/globals'
import { DialogWorker, FileSystemWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import * as ShowAboutElectron from '../src/parts/ShowAboutElectron/ShowAboutElectron.ts'

const detail = 'Version: 1.2.3\nCommit: abc123\nDate: unknown\nElectron: x\nChromium: x\nNode: x\nV8: x'

const registerFileSystemMock = (): ReturnType<typeof FileSystemWorker.registerMockRpc> => {
  return FileSystemWorker.registerMockRpc({
    'FileSystem.readFile'(uri: string): string {
      expect(uri).toBe('config.json')
      return JSON.stringify({
        commit: 'abc123',
        date: '',
        productName: 'Configured Editor',
        version: '1.2.3',
      })
    },
  })
}

const registerRendererMock = (): ReturnType<typeof RendererWorker.registerMockRpc> => {
  return RendererWorker.registerMockRpc({
    'ClipBoard.writeText'(_text: string): void {},
    'GetWindowId.getWindowId'(): number {
      return 1
    },
    'PlatformPaths.getConfigJsonPath'(): string {
      return 'config.json'
    },
    'Process.getChromeVersion'(): string {
      return 'x'
    },
    'Process.getElectronVersion'(): string {
      return 'x'
    },
    'Process.getNodeVersion'(): string {
      return 'x'
    },
    'Process.getV8Version'(): string {
      return 'x'
    },
  })
}

const registerDialogMock = (buttonIndex: number): ReturnType<typeof DialogWorker.registerMockRpc> => {
  return DialogWorker.registerMockRpc({
    'ElectronDialog.showMessageBox'(_options: unknown): number {
      return buttonIndex
    },
  })
}

const expectedOptions = {
  buttons: ['Copy', 'Ok'],
  detail,
  message: 'Configured Editor',
  productName: 'Configured Editor',
  title: 'Configured Editor',
  type: 'info',
  windowId: 1,
}

test('showAboutElectron - clicks ok button', async () => {
  using mockFileRpc = registerFileSystemMock()
  using mockRendererRpc = registerRendererMock()
  using mockDialogRpc = registerDialogMock(1)

  await ShowAboutElectron.showAboutElectron()

  expect(mockDialogRpc.invocations).toStrictEqual([['ElectronDialog.showMessageBox', expectedOptions]])
  expect(mockFileRpc.invocations).toStrictEqual([['FileSystem.readFile', 'config.json']])
  expect(mockRendererRpc.invocations.some((invocation: readonly unknown[]) => invocation[0] === 'ClipBoard.writeText')).toBe(false)
})

test('showAboutElectron - clicks copy button', async () => {
  using mockFileRpc = registerFileSystemMock()
  using mockRendererRpc = registerRendererMock()
  using mockDialogRpc = registerDialogMock(0)

  await ShowAboutElectron.showAboutElectron()

  expect(mockDialogRpc.invocations).toStrictEqual([['ElectronDialog.showMessageBox', expectedOptions]])
  expect(mockFileRpc.invocations).toStrictEqual([['FileSystem.readFile', 'config.json']])
  expect(mockRendererRpc.invocations.find((invocation: readonly unknown[]) => invocation[0] === 'ClipBoard.writeText')).toStrictEqual([
    'ClipBoard.writeText',
    detail,
  ])
})

test('showAboutElectron - shows an error message box when config.json cannot be read', async () => {
  using mockFileRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile'(uri: string): string {
      expect(uri).toBe('config.json')
      throw new Error('Bad Request\n    at fake stack frame')
    },
  })
  using mockRendererRpc = registerRendererMock()
  using mockDialogRpc = registerDialogMock(0)

  await expect(ShowAboutElectron.showAboutElectron()).resolves.toBeUndefined()

  expect(mockDialogRpc.invocations).toStrictEqual([
    [
      'ElectronDialog.showMessageBox',
      {
        buttons: ['Ok'],
        detail: 'Bad Request',
        message: 'Could not load About information',
        title: 'Could not load About information',
        type: 'error',
        windowId: 1,
      },
    ],
  ])
  expect(mockFileRpc.invocations).toStrictEqual([['FileSystem.readFile', 'config.json']])
  expect(mockRendererRpc.invocations.some((invocation: readonly unknown[]) => invocation[0] === 'ClipBoard.writeText')).toBe(false)
})
