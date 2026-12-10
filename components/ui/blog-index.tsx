'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import type { Post } from '@/app/blog/posts'
import { BlogSearch } from '@/components/ui/blog-search'
import { useSplashGone } from '@/components/ui/loader'
import { PageHeader } from '@/components/ui/page-header'
import { formatDate } from '@/lib/date'
import { spineFor } from '@/lib/spine'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * A small pile of books, one per post, newest on top. `getPosts()` already
 * sorts by date, so there is no sorting, pinning, or like-count fetching to do
 * here. The index stays quiet and the hearts live on the posts themselves.
 */
export function BlogIndex({ posts }: { posts: Post[] }) {
  const reduce = useReducedMotion()
  const ready = useSplashGone()

  return (
    <div className="mx-auto max-w-screen-xl px-6 py-16">
      <PageHeader
        title="Writings"
        lead="Thoughts worth keeping."
        meta={`${String(posts.length).padStart(2, '0')} entries`}
        action={<BlogSearch posts={posts} />}
      />

      <div className="mx-auto w-fit max-w-full sm:pt-6">
        <ul className="flex flex-col gap-[3px]">
          {posts.map((post, i) => {
            const { color, length, thickness, offset } = spineFor(post.uid, i, post.spine)

            // the oldest lands first, so the pile builds in the order they were written
            return (
              <motion.li
                key={post.uid}
                style={{ marginLeft: offset }}
                initial={{ opacity: 0, y: -28 }}
                animate={ready ? { opacity: 1, y: 0 } : undefined}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { duration: 0.45, ease: EASE, delay: (posts.length - 1 - i) * 0.09 }
                }
              >
                <Link
                  href={post.link}
                  className="spine relative flex max-w-full items-center gap-2.5 rounded-[3px] py-2 pr-8 pl-[25px] text-parchment transition-[translate] duration-300 focus:outline-hidden motion-safe:hover:translate-x-1.5 motion-safe:focus-visible:translate-x-1.5 focus-visible:ring-2 focus-visible:ring-moss-500"
                  style={{ backgroundColor: color, width: length, minHeight: thickness }}
                >
                  <span className="min-w-0 flex-1 font-serif text-[14.5px] font-medium leading-tight">
                    {post.title}
                  </span>
                  <span className="field-note shrink-0 text-[9px] text-parchment">
                    {formatDate(post.date, { month: 'short', day: 'numeric' })}
                  </span>
                  {i === 0 && (
                    // the header's frog sits on the newest book and rides along when it slides
                    <Image
                      src="/fwog_scaled_100x.gif"
                      alt=""
                      width={44}
                      height={44}
                      unoptimized
                      className="pointer-events-none absolute -top-[41px] right-11 h-11 w-11"
                    />
                  )}
                </Link>
              </motion.li>
            )
          })}
        </ul>
        <div
          aria-hidden
          className="-mx-3 mt-[3px] h-2 rounded-full bg-stone-200 shadow-[0_8px_14px_-8px_rgb(32_30_22/0.35)] sm:-mx-5"
        />
      </div>
    </div>
  )
}
