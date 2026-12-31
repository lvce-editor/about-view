import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { AboutState } from '../AboutState/AboutState.ts'
import * as AboutFocusId from '../AboutFocusId/AboutFocusId.ts'
import * as GetAboutDetailStringWeb from '../GetAboutDetailStringWeb/GetAboutDetailStringWeb.ts'
import * as GetErrorMessage from '../GetErrorMessage/GetErrorMessage.ts'
import * as LoadConfig from '../LoadConfig/LoadConfig.ts'

interface AboutContent {
  readonly isError?: boolean
  readonly lines: readonly string[]
  readonly productName: string
}

const getContent = async (): Promise<AboutContent> => {
  const config = await LoadConfig.loadConfig()
  return { lines: GetAboutDetailStringWeb.getDetailStringWeb(config), productName: config.productName }
}

const getErrorContent = (error: unknown): AboutContent => {
  return { isError: true, lines: [GetErrorMessage.getErrorMessage(error)], productName: '' }
}

const resolveContent = async (content?: AboutContent): Promise<AboutContent> => {
  if (content) {
    return content
  }
  try {
    return await getContent()
  } catch (error) {
    return getErrorContent(error)
  }
}

export const loadContent2 = async (context: AsyncCommandContext<AboutState>, content?: AboutContent): Promise<void> => {
  const resolvedContent = await resolveContent(content)
  await context.updateState((state) => ({
    ...state,
    focusId: AboutFocusId.Ok,
    isError: resolvedContent.isError === true,
    lines: resolvedContent.lines,
    productName: resolvedContent.productName,
  }))
}
