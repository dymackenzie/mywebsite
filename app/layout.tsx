import type { Metadata, Viewport } from 'next'
import { Fraunces, Inter, IBM_Plex_Mono } from 'next/font/google'
import { ReactLenis } from 'lenis/react'
import { getPosts } from '@/app/blog/posts'
import { HERO_CLIP, PROJECTS, VIDEOS } from '@/app/data'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Cursor } from '@/components/ui/cursor'
import { Loader } from '@/components/ui/loader'
import { cldPoster } from '@/lib/cloudinary'
import { WEBSITE_URL } from '@/lib/constants'
import { getAllFrames, getSeries } from '@/lib/gallery'
import 'lenis/dist/lenis.css'
import './globals.css'

// autoToggle pauses the smoothing whenever <html> is locked (loader,
// lightboxes), and anchors keeps "Back to top" working through it.
// shortcut: autoToggle needs Safari 17.4+ / Firefox 129+, call lenis.stop() from the lightboxes if older browsers matter
const SMOOTH_SCROLL = {
  autoToggle: true,
  anchors: true,
  stopInertiaOnNavigate: true,
}

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fff',
}

export const metadata: Metadata = {
  metadataBase: new URL(WEBSITE_URL),
  title: {
    default: 'Mackenzie Dy',
    template: '%s | Mackenzie Dy',
  },
  description:
    'The headspace of Mackenzie Dy. Come look inside my brain and see what I am up to.',
  keywords: ['Mackenzie Dy', 'portfolio', 'blog', 'projects'],
  authors: [{ name: 'Mackenzie Dy', url: WEBSITE_URL }],
  twitter: {
    card: 'summary_large_image',
    creator: '@mackenziedy',
  },
  openGraph: {
    type: 'website',
    url: WEBSITE_URL,
    title: 'Mackenzie Dy',
    description:
      'The headspace of Mackenzie Dy. Come look inside my brain and see what I am up to.',
    images: [{ url: '/fwog_scaled_1200x1200.png' }],
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/fwog_scaled_48x48.png',
  },
}

const pad = (n: number) => String(n).padStart(2, '0')

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const posts = await getPosts()
  const frames = getAllFrames()

  // what each menu card says and shows, worked out once at build
  // shortcut: fine while every page is prerendered, move it into a cached helper if one goes dynamic
  const menu = {
    '/blog': { count: `${pad(posts.length)} entries`, image: posts[0]?.cover },
    '/gallery': {
      count: `${pad(frames.length)} frames`,
      image: getSeries()[0]?.cover.src ?? frames[0]?.src,
    },
    '/videos': {
      count: `${pad(VIDEOS.length)} films`,
      image: HERO_CLIP.poster ?? cldPoster(HERO_CLIP.src, { width: 480 }),
    },
    '/projects': {
      count: `${pad(PROJECTS.length)} builds`,
      image: PROJECTS[0] && cldPoster(PROJECTS[0].video, { width: 480 }),
    },
  }

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${plexMono.variable}`}
    >
      <body id="top" className="bg-white text-ink">
        <ReactLenis root options={SMOOTH_SCROLL} />
        <Loader />
        <Cursor />
        <div id="page" className="flex min-h-screen flex-col">
          <Header menu={menu} />
          <main className="flex-1 overflow-x-clip">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
