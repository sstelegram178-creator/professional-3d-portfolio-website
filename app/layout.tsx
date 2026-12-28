import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Archivo, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

const title = 'Sudeep Mandal, Telegram bots and voice streaming'
const description =
  'Sudeep Mandal (SUDEEPBOTS) is a developer in Delhi who builds Telegram bots and voice chat streaming engines in Rust, C++ and Python.'

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'http://localhost:3000'),
  title,
  description,
  authors: [{ name: 'Sudeep Mandal', url: 'https://github.com/SUDEEPBOTS' }],
  openGraph: { title, description, type: 'website', siteName: 'SUDEEPBOTS' },
  twitter: { card: 'summary_large_image', title, description, creator: '@sudeeptelegram' },
  icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' } },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#d7dcdc',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable} bg-background`}>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
