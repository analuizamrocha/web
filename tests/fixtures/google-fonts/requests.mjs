// Derives the Google Fonts stylesheet URLs that `next/font/google` requests for the
// font calls in src/app/layout.tsx. Shared by update.mjs (which snapshots the CSS)
// and tests/google-fonts-fixture.test.ts (which fails fast when the snapshot drifts).
//
// Only the options this site uses are supported: an explicit `weight` array,
// optional `display`, and no `style` or `axes`. Anything else throws, so a config
// change can't silently produce the wrong URL.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const LAYOUT_PATH = fileURLToPath(new URL('../../../src/app/layout.tsx', import.meta.url))

// The user agent Turbopack sends to Google Fonts (it decides which CSS Google returns).
export const TURBOPACK_GOOGLE_FONTS_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36'

export const getGoogleFontRequests = (layoutSource = readFileSync(LAYOUT_PATH, 'utf8')) => {
  const importMatch = layoutSource.match(/import\s*\{([^}]+)\}\s*from\s*['"]next\/font\/google['"]/)
  if (!importMatch) return []

  const families = importMatch[1]
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)

  return families.map((family) => {
    const callMatch = layoutSource.match(new RegExp(`\\b${family}\\(\\{([\\s\\S]*?)\\}\\)`))
    if (!callMatch) throw new Error(`Could not find the ${family}({...}) call in layout.tsx`)

    const options = callMatch[1]
    if (/\b(style|axes)\s*:/.test(options)) {
      throw new Error(`${family}: style/axes options are not supported by requests.mjs yet`)
    }

    const weightMatch = options.match(/\bweight\s*:\s*\[([^\]]+)\]/)
    if (!weightMatch) throw new Error(`${family}: expected an explicit weight array`)

    const weights = [...weightMatch[1].matchAll(/['"](\d+)['"]/g)]
      .map((match) => Number(match[1]))
      .sort((a, b) => a - b)
    const display = options.match(/\bdisplay\s*:\s*['"](\w+)['"]/)?.[1] ?? 'swap'
    const urlFamily = family.replace(/_/g, '+')

    return {
      family: family.replace(/_/g, ' '),
      url: `https://fonts.googleapis.com/css2?family=${urlFamily}:wght@${weights.join(';')}&display=${display}`,
    }
  })
}

// Google normally serves static files like fonts.gstatic.com/s/<family>/v31/<id>.woff2.
// Sometimes it serves fonts.gstatic.com/l/font?kit=...&skey=...&v=... instead, and
// Turbopack can't handle the `&`/`=` in those URLs. A snapshot must only hold the first kind.
export const STATIC_FONT_URL = /^https:\/\/fonts\.gstatic\.com\/s\/[A-Za-z0-9_\-/.]+\.woff2$/

export const getFontFileUrls = (css) => [...css.matchAll(/src:\s*url\(([^)]+)\)/g)].map((match) => match[1])
