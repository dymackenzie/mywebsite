import Image, { type StaticImageData } from 'next/image'
import { LikeButton } from '@/components/ui/like-button'
import { formatDate } from '@/lib/date'
import type { PostMeta } from '@/app/blog/posts'

// Covers come in through the bundler so next/image knows their size up front.
// The text no longer jumps when the picture lands, and the 1 MB original isn't
// sent to a 720px column.
// shortcut: covers have to live in public/blog, widen the folder here if that changes
const covers = require.context('../../public/blog', false, /\.(jpe?g|png|webp)$/i)

function coverImage(path: string) {
  return covers<{ default: StaticImageData }>(`./${path.split('/').pop()}`).default
}

export function PostHeader({ meta }: { meta: PostMeta }) {
  return (
    <>
      {meta.cover && (
        <figure>
          <Image
            src={coverImage(meta.cover)}
            alt={meta.title}
            sizes="(max-width: 768px) 100vw, 720px"
            priority
            className="rounded-xl ring-1 ring-ink/5"
          />
        </figure>
      )}

      <h1>{meta.title}</h1>

      <div className="flex flex-wrap items-center gap-4 mt-3 mb-8">
        <span className="field-note">{formatDate(meta.date)}</span>
        {meta.tags?.map((tag) => (
          <span key={tag} className="field-note text-ink-muted">
            / {tag}
          </span>
        ))}
        <LikeButton uid={meta.uid} />
      </div>
    </>
  )
}
