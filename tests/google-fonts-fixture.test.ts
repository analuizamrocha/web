// @vitest-environment node
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

import {
  STATIC_FONT_URL,
  getFontFileUrls,
  getGoogleFontRequests,
} from './fixtures/google-fonts/requests.mjs'

const require = createRequire(import.meta.url)
// TODO: replace this cast if the fixture gets a .d.ts; it is a generated CommonJS module.
const stylesheets = require('./fixtures/google-fonts/stylesheets.cjs') as Record<string, string>

const REGENERATE_HINT = 'Run `bun tests/fixtures/google-fonts/update.mjs` to refresh the snapshot.'

describe('Google Fonts CI snapshot', () => {
  it('covers exactly the next/font/google requests in layout.tsx', () => {
    const expectedUrls = getGoogleFontRequests().map((request) => request.url).sort()

    expect(expectedUrls.length, 'layout.tsx should load fonts from next/font/google').toBeGreaterThan(0)
    expect(Object.keys(stylesheets).sort(), REGENERATE_HINT).toEqual(expectedUrls)
  })

  it('only references static fonts.gstatic.com/s/ files', () => {
    for (const [url, css] of Object.entries(stylesheets)) {
      const fontUrls = getFontFileUrls(css)

      expect(fontUrls.length, `${url} has no @font-face src`).toBeGreaterThan(0)
      for (const fontUrl of fontUrls) {
        expect(fontUrl, REGENERATE_HINT).toMatch(STATIC_FONT_URL)
      }
    }
  })
})
