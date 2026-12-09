import { Redis } from '@upstash/redis'

let client: Redis | null | undefined

/**
 * The one Upstash client for the server, made on first use from
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. It's null when they
 * aren't set, so local dev and `next build` work without a database. A
 * malformed URL throws here, so call it inside a try.
 */
export function getRedis() {
  if (client === undefined) {
    const url = process.env.UPSTASH_REDIS_REST_URL
    const token = process.env.UPSTASH_REDIS_REST_TOKEN
    client = url && token ? new Redis({ url, token }) : null
  }
  return client
}
