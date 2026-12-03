import type { AboutState } from '../AboutState/AboutState.ts'

export type RenderCommand = readonly [method: string, ...args: readonly unknown[]]

export interface Renderer {
  (oldState: AboutState, newState: AboutState): RenderCommand
}
