import type { KunChatReactionOption } from './types.ts'

// The reaction picker's geometry, as data. The full vocabulary is some 640
// animated images, so a picker mounts only the rows near its viewport; with
// fixed row heights the offsets are known without measuring a thing.

export interface KunChatReactionCell {
  /** Unique in the layout: an option can be in the recent section and in its
   *  own category. */
  id: string
  option: KunChatReactionOption
  /** Position among all cells, in reading order. */
  index: number
}

export type KunChatReactionRow =
  | { type: 'header'; section: number; top: number; height: number }
  | { type: 'cells'; section: number; top: number; height: number; cells: KunChatReactionCell[] }

export interface KunChatReactionSection {
  type: 'recent' | 'category' | 'other'
  /** The options' `category`; empty for `recent` and `other`. */
  category: string
  top: number
  /** Stands for the section on its tab. */
  first: KunChatReactionOption
}

export interface KunChatReactionLayout {
  sections: KunChatReactionSection[]
  rows: KunChatReactionRow[]
  cells: KunChatReactionCell[]
  height: number
}

export interface KunChatReactionLayoutOptions {
  columns: number
  /** Keys of recently used reactions, newest first; unknown ones are skipped. */
  recent?: readonly string[]
  rowHeight?: number
  headerHeight?: number
}

/**
 * Arrange the vocabulary into a recent section and one per category, in the
 * order the categories first appear. Without any category there is a single
 * section and no headers.
 */
export const layoutKunChatReactions = (
  options: readonly KunChatReactionOption[],
  { columns, recent = [], rowHeight = 40, headerHeight = 28 }: KunChatReactionLayoutOptions
): KunChatReactionLayout => {
  const groups = new Map<string, KunChatReactionOption[]>()
  const rest: KunChatReactionOption[] = []
  for (const option of options) {
    if (!option.category) {
      rest.push(option)
      continue
    }
    const group = groups.get(option.category)
    if (group) group.push(option)
    else groups.set(option.category, [option])
  }

  const byKey = new Map(options.map((o) => [o.key, o]))
  const used = [...new Set(recent)].flatMap((key) => byKey.get(key) ?? [])
  const plan: { type: KunChatReactionSection['type']; category: string; options: KunChatReactionOption[] }[] = []
  if (used.length) plan.push({ type: 'recent', category: '', options: used })
  for (const [category, list] of groups) plan.push({ type: 'category', category, options: list })
  if (rest.length) plan.push({ type: 'other', category: '', options: rest })

  const layout: KunChatReactionLayout = { sections: [], rows: [], cells: [], height: 0 }
  const headers = plan.length > 1 || groups.size > 0
  plan.forEach((group, section) => {
    layout.sections.push({
      type: group.type,
      category: group.category,
      top: layout.height,
      first: group.options[0]!,
    })
    if (headers) {
      layout.rows.push({ type: 'header', section, top: layout.height, height: headerHeight })
      layout.height += headerHeight
    }
    for (let i = 0; i < group.options.length; i += columns) {
      const cells = group.options.slice(i, i + columns).map((option, j) => ({
        id: `${section}:${option.key}`,
        option,
        index: layout.cells.length + j,
      }))
      layout.cells.push(...cells)
      layout.rows.push({ type: 'cells', section, top: layout.height, height: rowHeight, cells })
      layout.height += rowHeight
    }
  })
  return layout
}

const fold = (text: string) => text.normalize('NFKC').toLowerCase()

/** The options whose label, emoji, key or keywords contain every word of
 *  `query`. A blank query matches all of them. */
export const searchKunChatReactions = (
  options: readonly KunChatReactionOption[],
  query: string
): KunChatReactionOption[] => {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (!words.length) return [...options]
  return options.filter((o) => {
    const text = fold([o.label, o.emoji, o.key, ...(o.keywords ?? [])].join('\n'))
    return words.every((word) => text.includes(word))
  })
}
