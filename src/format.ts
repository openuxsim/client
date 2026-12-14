// Step 5.2: showing dates the way Google and Vercel do: "3 hours ago" rather than a timestamp.

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 86_400],
  ['month', 30 * 86_400],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
]
const RELATIVE = new Intl.RelativeTimeFormat('en', { numeric: 'auto' }) // "yesterday" rather than "1 day ago"

/** Step 5.5: the word with a capital first letter, e.g. "low" → "Low". */
export const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

/** How long ago `iso` was, in words, e.g. "3 hours ago". Anything under a minute is "just now". */
export function timeAgo(iso: string, now = Date.now()): string {
  const seconds = (new Date(iso).getTime() - now) / 1000
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return RELATIVE.format(Math.round(seconds / size), unit)
  }
  return 'just now'
}

/** Step 5.6: a count and its word, e.g. "1 persona", "3 personas". */
export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`
