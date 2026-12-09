import type { Metadata } from 'next'
import { getPosts } from './posts'
import { BlogIndex } from '@/components/ui/blog-index'

export const metadata: Metadata = {
  title: 'Writings',
}

export default async function BlogPage() {
  const posts = await getPosts()
  return <BlogIndex posts={posts} />
}
