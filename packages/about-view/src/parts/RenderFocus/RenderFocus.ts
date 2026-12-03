import type { AboutState } from '../AboutState/AboutState.ts'
import type { RenderCommand } from '../Renderer/Renderer.ts'
import * as GetFocusSelector from '../GetFocusSelector/GetFocusSelector.ts'

export const renderFocus = (oldState: AboutState, newState: AboutState): RenderCommand => {
  const name = GetFocusSelector.getFocusSelector(newState.focusId)
  return ['Viewlet.focusSelector', newState.uid, `[name="${name}"]`]
}
