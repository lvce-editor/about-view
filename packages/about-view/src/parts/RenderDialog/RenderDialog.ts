import type { AboutState } from '../AboutState/AboutState.ts'
import type { RenderCommand } from '../Renderer/Renderer.ts'
import * as CreateViewModel from '../CreateViewModel/CreateViewModel.ts'
import * as GetAboutVirtualDom from '../GetAboutVirtualDom/GetAboutVirtualDom.ts'

export const renderDialog = (oldState: AboutState, newState: AboutState): RenderCommand => {
  const { closeMessage, copyMessage, infoMessage, isError, lines, okMessage, productName } = CreateViewModel.createViewModel(newState)
  const dom = GetAboutVirtualDom.getAboutVirtualDom(productName, lines, closeMessage, okMessage, copyMessage, infoMessage, isError)
  return ['Viewlet.setDom2', newState.uid, dom]
}
