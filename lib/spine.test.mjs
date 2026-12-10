// The writings pile reads each book's look from here, so a slip shows up as a
// wrong colour or a book that pokes off a phone. Run with `npm test`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CLOTHS, spineFor } from './spine.ts'

const UIDS = Array.from({ length: 20 }, (_, i) => `blog-${i + 1}`)

test('uses the colour a post sets', () => {
  assert.equal(spineFor('blog-1', 0, '#123456').color, '#123456')
})

test('falls back to the same cloth every time', () => {
  const { color } = spineFor('blog-9', 0)
  assert.ok(CLOTHS.includes(color))
  assert.equal(spineFor('blog-9', 5).color, color)
})

test('keeps every book inside the size range', () => {
  for (const uid of UIDS) {
    const { length, thickness } = spineFor(uid, 0)
    assert.ok(length >= 370 && length <= 420, `${uid} is ${length}px long`)
    assert.ok(thickness >= 36 && thickness <= 40, `${uid} is ${thickness}px thick`)
  }
  // a pile of identical books would mean the variation broke
  assert.ok(new Set(UIDS.map((uid) => spineFor(uid, 0).length)).size > 1)
})

test('alternates the offset from the top', () => {
  assert.deepEqual(
    [0, 1, 2].map((i) => spineFor('blog-1', i).offset),
    [10, 0, 10]
  )
})
