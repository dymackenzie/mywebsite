// Built from the parts rather than new Date('2026-08-01'), which is midnight
// UTC and still July 31 in Vancouver.
export function formatDate(
  date?: string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }
) {
  if (!date) return ''
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', options)
}
