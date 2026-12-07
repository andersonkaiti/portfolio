import { Clarity } from '@components/analytics/clarity'
import { TooltipProvider } from '@components/ui/tooltip'
import { SITE_URL } from '@lib/agents/site'
import { bricolage, instrumentSans, jetBrainsMono } from '@lib/fonts'
import { ArrivalProvider } from '@providers/arrival'
import { LenisProvider } from '@providers/lenis'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages, getTranslations } from 'next-intl/server'
import { ThemeProvider } from 'next-themes'
import { Suspense } from 'react'
import { NavigationBar } from './_components/navigation-bar'
import { ScrollProgress } from './_components/scroll-progress'
import './globals.css'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale().catch(() => 'en')
  const t = await getTranslations('metadata.home').catch(
    () => (key: string) => key,
  )
  const ogLocale = locale === 'pt-BR' ? 'pt_BR' : 'en_US'

  return {
    metadataBase: new URL(SITE_URL),
    title: typeof t === 'function' ? t('title') : 'Anderson Kaiti',
    description: typeof t === 'function' ? t('description') : 'Portfolio',
    applicationName: 'Anderson Kaiti - Portfolio',
    authors: [{ name: 'Anderson Kaiti', url: SITE_URL }],
    keywords: [
      'Anderson Kaiti',
      'Full-Stack Developer',
      'React',
      'Next.js',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'TailwindCSS',
      'Docker',
      'Portfolio',
    ],
    alternates: {
      canonical: `${SITE_URL}/`,
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/`,
      locale: ogLocale,
      title: typeof t === 'function' ? t('title') : 'Anderson Kaiti',
      description: typeof t === 'function' ? t('description') : 'Portfolio',
      siteName: 'Anderson Kaiti',
    },
    twitter: {
      card: 'summary_large_image',
      title: typeof t === 'function' ? t('title') : 'Anderson Kaiti',
      description: typeof t === 'function' ? t('description') : 'Portfolio',
    },
    verification: {
      google: 'googlec07cb626ec36686a',
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: 'black-translucent',
      title: 'AK - Portfolio',
    },
    formatDetection: {
      telephone: false,
    },
    manifest: '/manifest.webmanifest',
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        {
          url: '/android-chrome-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          url: '/android-chrome-512x512.png',
          sizes: '512x512',
          type: 'image/png',
        },
      ],
      apple: [
        {
          url: '/apple-touch-icon.png',
          sizes: '180x180',
          type: 'image/png',
        },
      ],
    },
  }
}

async function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      {children}
    </NextIntlClientProvider>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${instrumentSans.variable} ${bricolage.variable} ${jetBrainsMono.variable}`}
    >
      <body className="relative antialiased transition-colors">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 hidden w-full max-w-6xl -translate-x-1/2 border-x border-foreground/20 md:block dark:border-border/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 hidden w-full max-w-312 -translate-x-1/2 border-x border-foreground/12 md:block dark:border-border/50"
        />
        <Suspense fallback={null}>
          <I18nProvider>
            <LenisProvider>
              <ThemeProvider
                attribute="class"
                defaultTheme="dark"
                disableTransitionOnChange
                enableSystem
              >
                <ArrivalProvider>
                  <TooltipProvider>
                    <ScrollProgress />
                    <NavigationBar />

                    {children}
                  </TooltipProvider>
                </ArrivalProvider>
              </ThemeProvider>
            </LenisProvider>
          </I18nProvider>
        </Suspense>

        <Analytics />
        <SpeedInsights />
        <Clarity />
      </body>
    </html>
  )
}
