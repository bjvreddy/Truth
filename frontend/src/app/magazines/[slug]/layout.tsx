import { Metadata, ResolvingMetadata } from 'next'

type Props = {
  params: { slug: string }
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const slug = params.slug

  // In a real app we'd fetch directly from the server here.
  // We don't have a server-side fetch wrapper in lib/api.ts for Server Components yet,
  // so we'll construct the URL directly or return generic metadata.
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/magazine/${slug}/`, { next: { revalidate: 60 } })
    if (res.ok) {
      const magazine = await res.json()
      
      const title = magazine.title?.en || magazine.title?.te || 'Magazine'
      const description = magazine.subtitle?.en || `Edition #${magazine.edition_number}`
      const imageUrl = magazine.cover_image_url || '/default-cover.png'

      return {
        title: `${title} | Truth Magazine`,
        description: description,
        openGraph: {
          title: title,
          description: description,
          url: `/magazines/${slug}`,
          siteName: 'Truth Magazine',
          images: [
            {
              url: imageUrl,
              width: 800,
              height: 600,
            },
          ],
          type: 'article',
        },
      }
    }
  } catch (error) {
    console.error('Error generating metadata:', error)
  }

  return {
    title: 'Truth Magazine',
  }
}

export default function MagazineLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
