import { expect, test } from '@jest/globals'
import * as GetErrorMessage from '../src/parts/GetErrorMessage/GetErrorMessage.ts'

test('getErrorMessage - returns the first line of an error message', () => {
  expect(GetErrorMessage.getErrorMessage(new Error('Bad Request\n    at fake stack frame'))).toBe('Bad Request')
})

test('getErrorMessage - returns a single-line message unchanged', () => {
  expect(GetErrorMessage.getErrorMessage(new Error('Bad Request'))).toBe('Bad Request')
})

test('getErrorMessage - falls back to the error name when the message is empty', () => {
  const error = new TypeError('placeholder')
  error.message = ''
  expect(GetErrorMessage.getErrorMessage(error)).toBe('TypeError')
})

test('getErrorMessage - returns string errors unchanged', () => {
  expect(GetErrorMessage.getErrorMessage('Something failed')).toBe('Something failed')
})

test('getErrorMessage - returns a fallback for other values', () => {
  expect(GetErrorMessage.getErrorMessage({ code: 400 })).toBe('Unknown error')
})
