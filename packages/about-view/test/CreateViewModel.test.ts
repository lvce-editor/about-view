import { expect, test } from '@jest/globals'
import type { AboutState } from '../src/parts/AboutState/AboutState.ts'
import * as AboutFocusId from '../src/parts/AboutFocusId/AboutFocusId.ts'
import * as CreateViewModel from '../src/parts/CreateViewModel/CreateViewModel.ts'

const createState = (overrides: Partial<AboutState>): AboutState => ({
  focusId: AboutFocusId.Ok,
  isError: false,
  lines: ['Version: 1.2.3'],
  productName: 'Configured Editor',
  uid: 1,
  ...overrides,
})

test('createViewModel - uses product name and info icon for a loaded state', () => {
  expect(CreateViewModel.createViewModel(createState({}))).toStrictEqual({
    closeMessage: 'Close Dialog',
    copyMessage: 'Copy',
    infoMessage: 'Info',
    isError: false,
    lines: ['Version: 1.2.3'],
    okMessage: 'Ok',
    productName: 'Configured Editor',
  })
})

test('createViewModel - uses error title and error icon for an error state', () => {
  expect(CreateViewModel.createViewModel(createState({ isError: true, lines: ['Bad Request'], productName: '' }))).toStrictEqual({
    closeMessage: 'Close Dialog',
    copyMessage: 'Copy',
    infoMessage: 'Error',
    isError: true,
    lines: ['Bad Request'],
    okMessage: 'Ok',
    productName: 'Could not load About information',
  })
})
