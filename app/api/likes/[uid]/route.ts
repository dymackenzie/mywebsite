import { createHash } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getPosts } from '@/app/blog/posts'
import { getRedis } from '@/lib/redis'

const DEGRADED = { count: 0, degraded: true }

// getRedis() is called inside the try in both handlers: a malformed Upstash
// URL throws while the client is being built, and that was an empty 500.

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const { uid } = await params

  try {
    const redis = getRedis()
    if (!redis) return NextResponse.json(DEGRADED)

    const count = (await redis.get<number>(`likes:${uid}`)) ?? 0
    return NextResponse.json({ count })
  } catch {
    return NextResponse.json(DEGRADED)
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const { uid } = await params

  const posts = await getPosts()
  if (!posts.some((post) => post.uid === uid)) {
    return NextResponse.json({ error: 'no such post' }, { status: 404 })
  }

  try {
    const redis = getRedis()
    if (!redis) return NextResponse.json(DEGRADED)

    // One like per visitor per post per day. The address is hashed so no raw
    // IPs end up in the database.
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
    const visitor = createHash('sha256').update(ip).digest('hex').slice(0, 16)
    const first = await redis.set(`liked:${uid}:${visitor}`, 1, {
      nx: true,
      ex: 60 * 60 * 24,
    })

    const count = first
      ? await redis.incr(`likes:${uid}`)
      : ((await redis.get<number>(`likes:${uid}`)) ?? 0)
    return NextResponse.json({ count })
  } catch {
    return NextResponse.json(DEGRADED)
  }
}
