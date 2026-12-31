import { beforeAll, beforeEach, expect, test } from '@jest/globals'
import { FileSystemWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { AboutState } from '../src/parts/AboutState/AboutState.ts'
import * as AboutFocusId from '../src/parts/AboutFocusId/AboutFocusId.ts'
import * as AboutStates from '../src/parts/AboutStates/AboutStates.ts'
import * as LoadContent2 from '../src/parts/LoadContent2/LoadContent2.ts'

beforeEach(() => {
  AboutStates.clear()
})

beforeAll(() => {
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      userAgent: 'Test',
    },
  })
})

const registerConfigJsonPathMock = (): ReturnType<typeof RendererWorker.registerMockRpc> => {
  return RendererWorker.registerMockRpc({
    'PlatformPaths.getConfigJsonPath'(): string {
      return 'config.json'
    },
  })
}

const oldState: AboutState = {
  focusId: AboutFocusId.Ok,
  isError: false,
  lines: ['old line'],
  productName: 'Old Name',
  uid: 1,
}

const runLoadContent = async (): Promise<AboutState> => {
  AboutStates.set(oldState.uid, oldState, oldState)
  const command = AboutStates.wrapAsyncCommand(LoadContent2.loadContent2)
  await command(oldState.uid)
  return AboutStates.get(oldState.uid).newState
}

test('loadContent2 loads metadata from config.json', async () => {
  using mockRendererRpc = registerConfigJsonPathMock()
  using mockFileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile'(uri: string): string {
      expect(uri).toBe('config.json')
      return JSON.stringify({
        commit: 'abc123',
        date: 'config-date',
        productName: 'Configured Editor',
        version: '1.2.3',
      })
    },
  })

  const newState = await runLoadContent()

  expect(newState).toStrictEqual({
    focusId: AboutFocusId.Ok,
    isError: false,
    lines: ['Version: 1.2.3', 'Commit: abc123', 'Date: Invalid Date: config-date', 'Browser: Test'],
    productName: 'Configured Editor',
    uid: 1,
  })
  expect(mockRendererRpc.invocations).toStrictEqual([['PlatformPaths.getConfigJsonPath']])
  expect(mockFileSystemRpc.invocations).toStrictEqual([['FileSystem.readFile', 'config.json']])
})

test('loadContent2 does not fall back to hardcoded metadata', async () => {
  using mockRendererRpc = registerConfigJsonPathMock()
  using mockFileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile'(): string {
      return JSON.stringify({})
    },
  })

  const newState = await runLoadContent()

  expect(newState).toStrictEqual({
    focusId: AboutFocusId.Ok,
    isError: false,
    lines: ['Version: ', 'Commit: ', 'Date: unknown', 'Browser: Test'],
    productName: '',
    uid: 1,
  })
  expect(mockRendererRpc.invocations).toStrictEqual([['PlatformPaths.getConfigJsonPath']])
  expect(mockFileSystemRpc.invocations).toStrictEqual([['FileSystem.readFile', 'config.json']])
})

test('loadContent2 shows an error state for invalid config.json', async () => {
  using mockRendererRpc = registerConfigJsonPathMock()
  using mockFileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile'(): string {
      return '{'
    },
  })

  const newState = await runLoadContent()

  expect(newState.isError).toBe(true)
  expect(newState.productName).toBe('')
  expect(newState.lines).toHaveLength(1)
  expect(typeof newState.lines[0]).toBe('string')
  expect(newState.lines[0]).not.toBe('')
  expect(mockRendererRpc.invocations).toStrictEqual([['PlatformPaths.getConfigJsonPath']])
  expect(mockFileSystemRpc.invocations).toStrictEqual([['FileSystem.readFile', 'config.json']])
})

test('loadContent2 shows the readable error message when config.json cannot be read', async () => {
  using mockRendererRpc = registerConfigJsonPathMock()
  using mockFileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile'(): string {
      throw new Error('Bad Request\n    at fake stack frame')
    },
  })

  const newState = await runLoadContent()

  expect(newState).toStrictEqual({
    focusId: AboutFocusId.Ok,
    isError: true,
    lines: ['Bad Request'],
    productName: '',
    uid: 1,
  })
  expect(mockRendererRpc.invocations).toStrictEqual([['PlatformPaths.getConfigJsonPath']])
  expect(mockFileSystemRpc.invocations).toStrictEqual([['FileSystem.readFile', 'config.json']])
})

test('loadContent2 clears the error state after a successful load', async () => {
  using mockRendererRpc = registerConfigJsonPathMock()
  using mockFileSystemRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile'(): string {
      return JSON.stringify({ commit: 'abc123', date: '', productName: 'Configured Editor', version: '1.2.3' })
    },
  })
  AboutStates.set(oldState.uid, { ...oldState, isError: true, lines: ['Bad Request'], productName: '' }, oldState)
  const command = AboutStates.wrapAsyncCommand(LoadContent2.loadContent2)
  await command(oldState.uid)

  expect(AboutStates.get(oldState.uid).newState.isError).toBe(false)
  expect(mockRendererRpc.invocations).toStrictEqual([['PlatformPaths.getConfigJsonPath']])
  expect(mockFileSystemRpc.invocations).toStrictEqual([['FileSystem.readFile', 'config.json']])
})

test('loadContent2 accepts explicit stable display content without reading config', async () => {
  AboutStates.set(oldState.uid, oldState, oldState)
  const command = AboutStates.wrapAsyncCommand(LoadContent2.loadContent2)
  await command(oldState.uid, { lines: ['Version: 1.0.0', 'Browser: Test Browser'], productName: 'Lvce Editor - OSS' })
  expect(AboutStates.get(oldState.uid).newState).toStrictEqual({
    focusId: AboutFocusId.Ok,
    isError: false,
    lines: ['Version: 1.0.0', 'Browser: Test Browser'],
    productName: 'Lvce Editor - OSS',
    uid: oldState.uid,
  })
})
