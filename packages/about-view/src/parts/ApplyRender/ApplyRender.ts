import type { AboutState } from '../AboutState/AboutState.ts'
import type { RenderCommand } from '../Renderer/Renderer.ts'
import * as GetRenderer from '../GetRenderer/GetRenderer.ts'

export const applyRender = (oldState: AboutState, newState: AboutState, diffResult: readonly number[]): readonly RenderCommand[] => {
  const commands: RenderCommand[] = []
  for (const item of diffResult) {
    const fn = GetRenderer.getRenderer(item)
    commands.push(fn(oldState, newState))
  }
  return commands
}
