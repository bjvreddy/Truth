import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Videos | Truth Magazine',
  description: 'Watch our latest exclusive interviews, debates, and editorial analyses directly from Truth Magazine.',
  openGraph: {
    title: 'Videos | Truth Magazine',
    description: 'Watch our latest exclusive interviews, debates, and editorial analyses directly from Truth Magazine.',
    url: '/videos',
    siteName: 'Truth Magazine',
    type: 'website',
  },
}

export default function VideosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
