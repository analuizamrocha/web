import { expect, test } from '@playwright/test'

const CANONICAL_WEBSITE_URL = 'https://www.analuizarocha.com.br'

function getXmlValues(xml: string, tagName: string): string[] {
  const pattern = new RegExp(`<${tagName}>(.*?)</${tagName}>`, 'g')
  return Array.from(xml.matchAll(pattern), ([, value]) => value.trim())
}

test('homepage renders hero content and primary CTA', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /Cada paciente uma história/i,
    })
  ).toBeVisible()

  await expect(
    page.locator('#hero').getByRole('link', {
      name: /Agende sua consulta agora pelo WhatsApp/i,
    })
  ).toBeVisible()

  const aboutImage = page.locator('img[alt*="formação internacional em coloproctologia"]')
  await expect(aboutImage).toHaveAttribute('width', '960')
  await expect(aboutImage).toHaveAttribute('height', '1200')
})

test('cookie consent stores accepted decision', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByText('Cookies & Privacidade')).toBeVisible({
    timeout: 10_000,
  })

  await page
    .getByRole('button', { name: /Aceitar cookies|Aceitar e continuar/i })
    .click()
  await page.waitForLoadState('domcontentloaded')

  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem('lgpd-cookie-consent'))
    )
    .toBe('accepted')
})

test('blog index renders and links to articles', async ({ page }) => {
  await page.goto('/blog')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /Cuidando da sua saúde intestinal/i,
    })
  ).toBeVisible()

  await expect(page.getByRole('link', { name: /Ler artigo/i }).first()).toBeVisible()
  await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(1)
})

test('blog post page renders expected heading and CTA', async ({ page }) => {
  // Skip the cookie banner; the floating booking button steps aside while it is open.
  await page.addInitScript(() => localStorage.setItem('lgpd-cookie-consent', 'rejected'))
  await page.goto('/blog/fissura-anal-tratamento')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /Fissura anal:/i,
    })
  ).toBeVisible()

  const floatingBooking = page.getByRole('link', { name: /pelo WhatsApp/i })
  // Hidden (and inert) while the article header is on screen.
  await expect(floatingBooking).toBeHidden()

  // Shows once the reader is inside the article text.
  await page.locator('.prose h2').first().scrollIntoViewIfNeeded()
  await expect(floatingBooking).toBeVisible()

  // Steps aside when the footer booking card arrives.
  const footerBooking = page.getByRole('link', { name: /Agendar consulta com coloproctologista/i })
  await footerBooking.scrollIntoViewIfNeeded()
  await expect(footerBooking).toBeVisible()
  await expect(floatingBooking).toBeHidden()
})

test('treatments page renders heading and treatment cards', async ({ page }) => {
  await page.goto('/tratamentos')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /Tratamentos de Coloproctologia/i,
    })
  ).toBeVisible()

  await expect(
    page.getByRole('link', { name: /Ver detalhes sobre Cirurgias a Laser/i })
  ).toBeVisible()

  await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(1)
})

test('treatment heroes are preloaded without changing their layout', async ({ page }) => {
  const treatmentSlugs = [
    'cx-cisto-pilonidal',
    'cx-fistulas-anorretais',
    'cx-laser',
    'doencas-inflamatorias-intestinais',
    'hemorroidas',
    'hpv-anal',
    'rastreio-cancer-anal',
    'sindrome-intestino-irritavel',
    'toxina-botulinica',
  ]

  for (const slug of treatmentSlugs) {
    await page.goto(`/tratamentos/${slug}`)
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(1)
    const heroImage = page.locator('figure img')
    await expect(heroImage).toHaveCount(1)
    await expect(heroImage).toHaveAttribute('width', '1200')
    await expect(heroImage).toHaveAttribute('height', '800')
  }
})

test('hemorrhoid treatment keeps its canonical URL and generic consultation link', async ({ page }) => {
  const treatmentPath = '/tratamentos/hemorroidas'
  const treatmentUrl = `${CANONICAL_WEBSITE_URL}${treatmentPath}`
  const title = 'Tratamento e cirurgia de hemorroidas em Curitiba'

  await page.goto(treatmentPath)
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  await expect(page).toHaveTitle(`${title} | Dra. Ana Luiza M. Rocha`)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', treatmentUrl)
  await expect(page.getByRole('link', { name: 'Clínica Nassif, no Batel' })).toHaveAttribute(
    'href',
    '/locais-de-atendimento/clinica-nassif'
  )

  const cta = page.getByRole('link', { name: /Agendar consulta para tratamento de hemorroidas/ })
  await expect(cta).toBeVisible()
  const href = new URL((await cta.getAttribute('href'))!)
  expect(href.origin + href.pathname).toBe('https://wa.me/554130739732')
  expect([...href.searchParams]).toEqual([
    ['text', 'Olá! Gostaria de agendar uma consulta com a Dra Ana Luiza Rocha '],
  ])

  const jsonLd = (await page.locator('script[type="application/ld+json"]').allTextContents())
    .map((script) => JSON.parse(script))
  const nodes = jsonLd.flatMap((schema) => schema['@graph'] ?? [schema])
  const physicianId = `${CANONICAL_WEBSITE_URL}/#physician`
  const serviceIds = [`${treatmentUrl}#ligadura-elastica`, `${treatmentUrl}#cirurgia`]
  expect(nodes).toEqual(expect.arrayContaining([
    expect.objectContaining({
      '@id': physicianId,
      availableService: serviceIds.map((id) => ({ '@id': id })),
    }),
    expect.objectContaining({ '@id': serviceIds[0], '@type': 'MedicalProcedure' }),
    expect.objectContaining({ '@id': serviceIds[1], '@type': 'SurgicalProcedure' }),
  ]))

  const faq = nodes.find((node) => node['@type'] === 'FAQPage')
  expect(faq.mainEntity).toHaveLength(7)
  for (const item of faq.mainEntity) {
    await expect(page.getByRole('heading', { level: 3, name: item.name, exact: true })).toBeVisible()
    await expect(page.getByText(item.acceptedAnswer.text, { exact: true })).toBeVisible()
  }

  const sitemap = await page.request.get('/sitemap.xml')
  expect(getXmlValues(await sitemap.text(), 'loc')).toContain(treatmentUrl)
})

test('framework caching keeps versioned assets fast and public images replaceable', async ({ page }) => {
  const homepageResponse = await page.request.get('/')
  expect(homepageResponse.ok()).toBeTruthy()
  expect(homepageResponse.headers()['cache-control']).not.toContain('s-maxage=0')

  const faviconResponse = await page.request.get('/favicon.ico')
  expect(faviconResponse.ok()).toBeTruthy()
  expect((await faviconResponse.body()).byteLength).toBeLessThan(20_000)

  const publicImageResponse = await page.request.get('/images/og.png')
  expect(publicImageResponse.ok()).toBeTruthy()
  expect(publicImageResponse.headers()['cache-control']).not.toContain('immutable')
})

test('technical social metadata and article schema use valid site resources', async ({ page }) => {
  await page.goto('/tratamentos')
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    `${CANONICAL_WEBSITE_URL}/tratamentos`
  )

  await page.goto('/blog/fissura-anal-tratamento')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    `${CANONICAL_WEBSITE_URL}/images/og.png`
  )

  const schemas = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents()
  expect(schemas.length).toBeGreaterThan(0)
  expect(() => schemas.map((schema) => JSON.parse(schema))).not.toThrow()
  expect(schemas.join(' ')).not.toContain('/search?q=')
  expect(schemas.join(' ')).not.toContain('/logo.png')

  const socialImageResponse = await page.request.get('/images/og.png')
  expect(socialImageResponse.ok()).toBeTruthy()
})

test('privacy page keeps noindex while owning its canonical and social URL', async ({ page }) => {
  await page.goto('/politica-privacidade')

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex, nofollow/i
  )
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${CANONICAL_WEBSITE_URL}/politica-privacidade`
  )
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    `${CANONICAL_WEBSITE_URL}/politica-privacidade`
  )
})

test('sitemap and robots expose canonical crawl signals', async ({ page }) => {
  const sitemapResponse = await page.request.get('/sitemap.xml')
  expect(sitemapResponse.ok()).toBeTruthy()

  const sitemapXml = await sitemapResponse.text()
  const locs = getXmlValues(sitemapXml, 'loc')
  const blogPostLocs = locs.filter((loc) => loc.startsWith(`${CANONICAL_WEBSITE_URL}/blog/`))

  expect(locs.length).toBeGreaterThan(0)
  expect(locs).toContain(`${CANONICAL_WEBSITE_URL}/blog`)
  expect(blogPostLocs.length).toBeGreaterThan(0)
  expect(locs).not.toContain(`${CANONICAL_WEBSITE_URL}/politica-privacidade`)
  expect(sitemapXml).toContain('<lastmod>2026-07-18</lastmod>')

  for (const loc of locs) {
    expect(loc.startsWith(CANONICAL_WEBSITE_URL)).toBeTruthy()
  }

  const robotsResponse = await page.request.get('/robots.txt')
  expect(robotsResponse.ok()).toBeTruthy()

  const robotsTxt = await robotsResponse.text()
  expect(robotsTxt).toContain(`Sitemap: ${CANONICAL_WEBSITE_URL}/sitemap.xml`)
})
