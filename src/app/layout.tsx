import './globals.css'

import type { Metadata } from 'next'
import localFont from 'next/font/local'

import { Header } from '@/components/ui/Header'
import { Footer } from '@/components/ui/Footer'
import { ClientProviders } from '@/components/layout/ClientProviders'
import {
  DR_NAME,
  DR_NAME_ABBREVIATED,
  CLINICA_NASSIF,
  WEBSITE_URL,
  LLMS_INDEX_PATH,
  TAG_INSTAGRAM,
} from '@/lib/constants'
import { validateTrackingUrl } from '@/lib/whatsapp-tracking'
import { getStructuredData } from '@/lib/structured-data'

// Self-hosted copies of the Google Fonts latin variable files (SIL OFL 1.1),
// so builds never fetch fonts over the network. See src/app/fonts/README.md.
const montserrat = localFont({
  src: './fonts/montserrat-latin-variable.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-montserrat',
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'arial'],
  adjustFontFallback: 'Arial',
})

const literata = localFont({
  src: './fonts/literata-latin-variable.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-pt-serif',
  display: 'swap',
  preload: true,
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: 'Times New Roman',
})

const SITE_BRAND = DR_NAME_ABBREVIATED
const DEFAULT_SITE_TITLE = `${SITE_BRAND} | Coloproctologista Curitiba`

export const metadata: Metadata = {
  metadataBase: new URL(WEBSITE_URL),
  title: {
    default: DEFAULT_SITE_TITLE,
    template: `%s | ${SITE_BRAND}`,
  },
  description:
    'Coloproctologista em Curitiba. Cuidado clínico e cirúrgico com foco em hemorroidas, fissuras, fístulas, HPV anal e doenças inflamatórias intestinais. Clínica Nassif, Batel.',
  keywords: [
    'coloproctologista curitiba',
    'coloproctologia curitiba',
    'ana luiza rocha',
    'cirurgia hemorroidas curitiba',
    'tratamento fissura anal',
    'proctologista curitiba',
    'médica intestino curitiba',
    'cirurgia ânus curitiba',
    'HPV anal tratamento',
    'botox fissura anal',
    'ligadura elástica hemorroidas',
    'colonoscopia curitiba',
    'síndrome intestino irritável',
    'doenças inflamatórias intestinais',
    'cisto pilonidal cirurgia',
    'fístula anorretal',
    'câncer canal anal',
    'batel curitiba',
    'clínica nassif',
    'crm pr 45351',
  ],
  authors: [{ name: DR_NAME }],
  creator: DR_NAME,
  publisher: DR_NAME,
  classification: 'Medical Professional Services',
  category: 'Healthcare',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
  },
  alternates: {
    canonical: WEBSITE_URL,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/icon-48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icons/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon.ico',
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: WEBSITE_URL,
    title: DEFAULT_SITE_TITLE,
    description:
      'Dra. Ana Luiza M. Rocha, especialista em Coloproctologia em Curitiba. Cuidado clínico e cirúrgico humanizado para tratamento de hemorroidas, fissuras anais, HPV e doenças inflamatórias intestinais.',
    siteName: `${DR_NAME} - Coloproctologia`,
    images: [
      {
        url: `${WEBSITE_URL}/images/og.png`,
        width: 547,
        height: 684,
        alt: `${DR_NAME} - Coloproctologista em Curitiba - Especialista em cuidado clínico e cirúrgico do intestino, reto e ânus`,
        type: 'image/png',
      },
      {
        url: `${WEBSITE_URL}/images/sobre-mim.webp`,
        width: 960,
        height: 1200,
        alt: `${DR_NAME} - Formação e qualificações profissionais em coloproctologia`,
        type: 'image/webp',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_SITE_TITLE,
    description:
      'Especialista em Coloproctologia oferecendo cuidado clínico e cirúrgico humanizado do intestino, reto e ânus em Curitiba.',
    images: [
      {
        url: `${WEBSITE_URL}/images/og.png`,
        alt: `${DR_NAME} - Coloproctologista em Curitiba`,
      },
    ],
    creator: TAG_INSTAGRAM,
    site: TAG_INSTAGRAM,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    'geo.region': 'BR-PR',
    'geo.placename': 'Curitiba',
    'geo.position': `${CLINICA_NASSIF.coordinates.latitude};${CLINICA_NASSIF.coordinates.longitude}`,
    ICBM: `${CLINICA_NASSIF.coordinates.latitude}, ${CLINICA_NASSIF.coordinates.longitude}`,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const isVercelRuntime = Boolean(process.env.VERCEL)

  return (
    <html lang="pt-BR">
      <head>
        {/* LLM content index — machine-readable, invisible to users */}
        <link rel="llms" href={LLMS_INDEX_PATH} />
        <link rel="describedby" href={LLMS_INDEX_PATH} />
        {/* Structured data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: getStructuredData(),
          }}
        />
        {/* React Grab - development only */}
        {process.env.NODE_ENV === 'development' && (
          <script
            src="//unpkg.com/react-grab/dist/index.global.js"
            crossOrigin="anonymous"
            defer
          />
        )}
      </head>
      <body className={`${montserrat.variable} ${literata.variable} font-sans`}>
        <a
          id="skip-to-content"
          href="#main"
          className="fixed left-4 top-0 z-[100] -translate-y-full rounded-md bg-primary px-4 py-3 font-semibold text-background shadow-lg transition-transform focus:translate-y-4 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
        >
          Ir para o conteúdo principal
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <ClientProviders
          enableVercelSignals={isVercelRuntime}
          enableWhatsAppTracking={Boolean(validateTrackingUrl(process.env.WHATSAPP_HOME_TRACKING_URL))}
        />
      </body>
    </html>
  )
}
