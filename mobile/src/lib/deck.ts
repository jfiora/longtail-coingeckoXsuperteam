// Which cards the feed shows. Followed assets win. With none followed, the daily brief fills the deck
// so the screen is never a blank list. Order of follows is kept.

export function pickDeck<T extends { id: string }>(
  rows: T[],
  followedIds: string[],
  brief: T[],
): { cards: T[]; fromFollows: boolean } {
  const byId = new Map(rows.map((row) => [row.id, row]))
  const seen = new Set<string>()
  const cards: T[] = []
  for (const id of followedIds) {
    const row = byId.get(id)
    if (!row || seen.has(row.id)) continue
    seen.add(row.id)
    cards.push(row)
  }
  if (cards.length > 0) return { cards, fromFollows: true }
  return { cards: brief, fromFollows: false }
}
