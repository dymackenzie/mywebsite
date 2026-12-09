import type { MetadataRoute } from 'next'
import { getPosts } from '@/app/blog/posts'
import { getSeries } from '@/lib/gallery'
import { WEBSITE_URL } from '@/lib/constants'

// Built from the posts and photo folders, so a new one is listed on the next deploy.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/blog', '/gallery', '/videos', '/projects']
  const posts = await getPosts()

  return [
    ...pages.map((path) => ({ url: `${WEBSITE_URL}${path}` })),
    ...posts.map((post) => ({
      url: `${WEBSITE_URL}${post.link}`,
      lastModified: post.date,
    })),
    ...getSeries().map((series) => ({
      url: `${WEBSITE_URL}/gallery/${series.slug}`,
    })),
  ]
}
