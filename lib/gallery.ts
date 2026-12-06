import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { StaticImageData } from 'next/image'
import type { GalleryImage } from '@/components/ui/gallery-grid'

/**
 * The gallery is whatever sits in public/images at build time.
 *
 *   public/images/*.webp            → loose frames
 *   public/images/<slug>/*.webp     → a named series at /gallery/<slug>
 *   public/images/<slug>/series.json → optional { title, blurb, cover, order }
 *
 * Adding a series is making a folder; nothing needs registering anywhere.
 */

export type GallerySeries = {
  slug: string
  title: string
  blurb?: string
  cover: GalleryImage
  images: GalleryImage[]
}

type SeriesMeta = {
  title?: string
  blurb?: string
  /** Filename within the folder, e.g. "KEN07001.webp". */
  cover?: string
  /** Lower sorts first; series without one fall to the end, sorted by title. */
  order?: number
}

const IMAGES_DIR = join(process.cwd(), 'public', 'images')

// The photos come in through the bundler instead of being read off disk. Each
// one gets a URL with its content hash in it, so a browser can keep it for good
// rather than asking the server again on every visit, and a re-exported photo
// under the same filename still shows up straight away.
const photos = require.context(
  '../public/images',
  true,
  /\.(jpe?g|png|webp|gif)$/i
)

// keys look like "./KEN00214.webp" and "./<slug>/KEN05205.webp". Anything
// nested deeper is ignored.
const KEYS = photos
  .keys()
  .filter((key) => key.startsWith('./') && key.split('/').length <= 3)
  .sort()

const SLUGS = [
  ...new Set(
    KEYS.map((key) => key.split('/'))
      .filter((parts) => parts.length === 3)
      .map((parts) => parts[1])
  ),
]

function toImage(key: string): GalleryImage {
  const { src, width, height } = photos<{ default: StaticImageData }>(key).default
  return { src, width, height }
}

/** Keys of the photos directly inside one folder. '' is the top level. */
function keysIn(folder: string) {
  const prefix = folder ? `./${folder}/` : './'
  return KEYS.filter(
    (key) => key.startsWith(prefix) && !key.slice(prefix.length).includes('/')
  )
}

// self-check: every photo has to land in exactly one place. Two slugs where
// one starts with the other ("trail", "trail-2") is the easy way to break it.
const placed = ['', ...SLUGS].reduce((n, dir) => n + keysIn(dir).length, 0)
if (placed !== KEYS.length) {
  throw new Error(`gallery: ${KEYS.length} photos bundled, ${placed} placed`)
}

function readMeta(absDir: string): SeriesMeta {
  try {
    return JSON.parse(
      readFileSync(join(absDir, 'series.json'), 'utf8')
    ) as SeriesMeta
  } catch {
    return {}
  }
}

/** "coast-trail" → "Coast Trail" — the fallback when there is no series.json. */
function titleFromSlug(slug: string) {
  return slug
    .split(/[-_]/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

export function getSeries(): GallerySeries[] {
  const found: (GallerySeries & { order?: number })[] = []

  for (const slug of SLUGS) {
    const images = keysIn(slug).map(toImage)

    const meta = readMeta(join(IMAGES_DIR, slug))
    const coverKey = `./${slug}/${meta.cover}`
    const cover = KEYS.includes(coverKey) ? toImage(coverKey) : images[0]

    found.push({
      slug,
      title: meta.title ?? titleFromSlug(slug),
      blurb: meta.blurb,
      cover,
      images,
      order: meta.order,
    })
  }

  return found.sort((a, b) => {
    const ao = a.order ?? Infinity
    const bo = b.order ?? Infinity
    return ao === bo ? a.title.localeCompare(b.title) : ao - bo
  })
}

export function getSeriesBySlug(slug: string): GallerySeries | undefined {
  return getSeries().find((series) => series.slug === slug)
}

/** The loose frames only — series frames live on their own pages. */
export function getAllFrames(): GalleryImage[] {
  return keysIn('').map(toImage)
}
