export type PostMeta = {
  title: string
  description: string
  date: string
  uid: string
  tags?: string[]
  cover?: string
  // cloth colour on the writings pile, lib/spine picks one if it's missing
  spine?: string
}

export type Post = PostMeta & {
  slug: string
  link: string
}

/**
 * Build the metadata export for a blog post. Each `page.mdx` calls this once,
 * and the same object drives both the Next.js `<head>` and the blog index.
 */
export function definePost(meta: PostMeta) {
  return {
    ...meta,
    // Next replaces the layout's whole openGraph block with this one instead of
    // merging them, so the picture has to be passed again here.
    openGraph: {
      title: meta.title,
      description: meta.description,
      type: 'article' as const,
      images: meta.cover ? [meta.cover] : undefined,
    },
  }
}

// Bundled instead of read off disk, so the likes route can check a post id at
// runtime too, where the app folder isn't deployed.
const files = require.context('./(post)', true, /^\.\/[^/]+\/page\.mdx$/)

/**
 * Every post under `app/blog/(post)/<slug>/page.mdx`, with its listing data
 * pulled straight from the `metadata` export so adding a post is just one file.
 */
export async function getPosts(): Promise<Post[]> {
  const posts = files.keys().map((key) => {
    const slug = key.split('/')[1]
    const { metadata } = files<{ metadata: PostMeta }>(key)
    return {
      title: metadata.title,
      description: metadata.description,
      date: metadata.date,
      uid: metadata.uid,
      tags: metadata.tags,
      cover: metadata.cover,
      spine: metadata.spine,
      slug,
      link: `/blog/${slug}`,
    }
  })

  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
}
