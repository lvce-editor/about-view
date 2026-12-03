import type { Test } from '@lvce-editor/test-with-playwright'
import { closeAbout, openAbout } from './_about.js'

export const name = 'about.show-once'

export const test: Test = async ({ About, expect, Locator }) => {
  const aboutApi = { About, expect, Locator }
  await openAbout(aboutApi)

  try {
    await About.show()

    const dialogContent = Locator('.DialogContent')
    await expect(dialogContent).toHaveCount(1)
    await expect(dialogContent).toBeVisible()
  } finally {
    await closeAbout(aboutApi)
  }
}
