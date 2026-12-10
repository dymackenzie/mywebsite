// Cloth for posts that don't pick a `spine` colour. Cream text stays over 5:1
// on every one of them.
export const CLOTHS = ['#1f3a52', '#3f5357', '#94492e', '#304928', '#554d42', '#6d3818']

// Books vary a little in size like Shelf's do. It's keyed off the post id so a
// book keeps its size between builds, and it has nothing to do with post length.
export function spineFor(uid: string, index: number, color?: string) {
  let h = 0
  for (const c of uid) h = (h * 31 + c.charCodeAt(0)) >>> 0

  return {
    color: color ?? CLOTHS[h % CLOTHS.length],
    length: 370 + (h % 6) * 10,
    thickness: 36 + (h % 3) * 2,
    offset: index % 2 ? 0 : 10,
  }
}
