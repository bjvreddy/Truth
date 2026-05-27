import '@/styles/globals.css'
import type { Metadata } from 'next'
import { Inter, Noto_Sans_Telugu } from 'next/font/google'
import { LocaleProvider } from '@/lib/i18n'
import { AuthProvider } from '@/context/AuthContext'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const notoTelugu = Noto_Sans_Telugu({
  subsets: ['telugu'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-noto-telugu',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Truth - Multilingual Magazine',
  description: 'Premium multilingual magazine platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${notoTelugu.variable}`} suppressHydrationWarning>
      <body className={`${inter.className} font-sans`} style={{ fontFamily: "var(--font-inter), var(--font-noto-telugu), sans-serif" }} suppressHydrationWarning>
        <LocaleProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  )
}
