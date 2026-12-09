// Every video and poster on the site goes through these two, so a slip here
// breaks all of them at once. Run with `npm test`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cldPoster, cldVideo } from './cloudinary.ts'

const CLIP =
  'https://res.cloudinary.com/dy5qhfyed/video/upload/v1780305010/pano_i7ppeh.mp4'

test('slots the transform in after /upload/', () => {
  assert.equal(
    cldVideo(CLIP, { width: 720 }),
    'https://res.cloudinary.com/dy5qhfyed/video/upload/f_auto,q_auto,w_720,c_limit/v1780305010/pano_i7ppeh.mp4'
  )
  assert.equal(
    cldVideo(CLIP, { quality: 'auto:good' }),
    'https://res.cloudinary.com/dy5qhfyed/video/upload/f_auto,q_auto:good/v1780305010/pano_i7ppeh.mp4'
  )
})

test('poster swaps the extension and keeps a query string', () => {
  assert.equal(
    cldPoster(`${CLIP}?t=1`, { width: 640 }),
    'https://res.cloudinary.com/dy5qhfyed/video/upload/f_auto,q_auto,w_640,c_limit/v1780305010/pano_i7ppeh.jpg?t=1'
  )
})

test('leaves a URL that is not a Cloudinary upload alone', () => {
  const other = 'https://example.com/videos/clip.mp4'
  assert.equal(cldVideo(other, { width: 720 }), other)
})
