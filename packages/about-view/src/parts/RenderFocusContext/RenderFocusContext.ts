import type { AboutState } from '../AboutState/AboutState.ts'
import type { RenderCommand } from '../Renderer/Renderer.ts'
import * as WhenExpression from '../WhenExpression/WhenExpression.ts'

export const renderFocusContext = (oldState: AboutState, newState: AboutState): RenderCommand => {
  return ['Viewlet.setFocusContext', newState.uid, WhenExpression.FocusAbout]
}
