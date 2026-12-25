import type { KunChatUser } from './types.ts'
import { formatKunChatMarkdown, parse } from './markdown.ts'

// Mentions in the composer's input. A mention is written `[@name](mention:42)`
// in composer markdown, which nobody should have to read while typing, so the
// input shows `@name` and keeps track of which stretches of it are mentions.
// Markdown stays the composer's value: `collapse` turns it into what the input
// shows, `expand` turns that back, and `expand(collapse(source))` is `source`.
// All positions are UTF-16 code units, as an input's selection counts them.

export interface KunChatInputMention {
  /** Where the mention starts in the input's text. */
  offset: number
  /** Length of the name as shown, the `@` included. */
  length: number
  /** How it is written in composer markdown. */
  source: string
}

/** What the composer's input holds: the text as shown, and the mentions in
 *  it, in order and never overlapping. */
export interface KunChatInput {
  text: string
  mentions: KunChatInputMention[]
}

const trailingBackslashes = (s: string) => {
  let k = 0
  while (k < s.length && s[s.length - 1 - k] === '\\') k++
  return k
}

/** Composer markdown → what the input shows. Everything but the mentions
 *  stays as typed. */
export const collapseKunChatMentions = (source: string): KunChatInput => {
  let text = ''
  let cursor = 0
  const mentions: KunChatInputMention[] = []
  parse(source, (start, end, label) => {
    const before = source.slice(cursor, start)
    // Backslashes before a mention's `[` are written doubled; before the `@`
    // shown in its place each one stands for itself.
    text += before.slice(0, before.length - trailingBackslashes(before) / 2)
    mentions.push({ offset: text.length, length: label.length, source: source.slice(start, end) })
    text += label
    cursor = end
  })
  return { text: text + source.slice(cursor), mentions }
}

/**
 * What the input shows → composer markdown. `mentions` are those that are
 * mentions in the result: the syntax cannot spell one inside `code`, a pre
 * block or a link's target, so there it is written as its plain text.
 */
export const expandKunChatMentions = (
  input: KunChatInput
): { source: string; mentions: KunChatInputMention[] } => {
  let mentions = input.mentions
  for (;;) {
    let source = ''
    let cursor = 0
    const starts: number[] = []
    for (const m of mentions) {
      const before = input.text.slice(cursor, m.offset)
      source += before + '\\'.repeat(trailingBackslashes(before))
      starts.push(source.length)
      source += m.source
      cursor = m.offset + m.length
    }
    source += input.text.slice(cursor)
    if (!mentions.length) return { source, mentions }

    const read = new Set<number>()
    parse(source, (start) => read.add(start))
    const kept = mentions.filter((_, i) => read.has(starts[i]!))
    if (kept.length === mentions.length) return { source, mentions }
    mentions = kept
  }
}

/** Replace `[start, end)` of the input with `inserted`. A mention the edit
 *  reaches into is a mention no longer: what is left of it is plain text. */
export const editKunChatInput = (
  input: KunChatInput,
  start: number,
  end: number,
  inserted: string
): KunChatInput => {
  const shift = inserted.length - (end - start)
  return {
    text: input.text.slice(0, start) + inserted + input.text.slice(end),
    mentions: input.mentions.flatMap((m) => {
      if (m.offset + m.length <= start) return [m]
      return m.offset >= end ? [{ ...m, offset: m.offset + shift }] : []
    }),
  }
}

/**
 * Carry the mentions over to `text`, what the input holds after the user
 * edited it. `caret` is the selection's end after the edit: it tells which of
 * two equal characters was typed or deleted, which the texts alone cannot.
 */
export const trackKunChatInput = (
  input: KunChatInput,
  text: string,
  caret: number
): KunChatInput => {
  const prev = input.text
  if (text === prev) return input
  // An edit leaves the caret after what it inserted. Undo and redo may not,
  // and then the longest common end of the two texts has to do.
  let tail = text.length - caret
  if (tail > prev.length || !prev.endsWith(text.slice(caret))) {
    const max = Math.min(prev.length, text.length)
    tail = 0
    while (tail < max && prev[prev.length - 1 - tail] === text[text.length - 1 - tail]) tail++
  }
  const max = Math.min(prev.length, text.length) - tail
  let start = 0
  while (start < max && prev[start] === text[start]) start++
  return editKunChatInput(input, start, prev.length - tail, text.slice(start, text.length - tail))
}

/** Longest name fragment that still completes. */
const QUERY_LIMIT = 32

/**
 * The mention being typed at the caret: where its `@` is and what follows it,
 * or null. The `@` may follow anything but an ASCII letter or digit, which is
 * an email address. telegram-tt wants a space before it (`(?:^|\s)@`); Chinese
 * has none to offer. The query ends at white space, so a name with a space in
 * it is found by its first word.
 */
export const kunChatMentionQuery = (
  input: KunChatInput,
  caret: number
): { start: number; query: string } | null => {
  const match = /(?:^|[^A-Za-z0-9])[@＠]([^\s@＠]*)$/.exec(input.text.slice(0, caret))
  if (!match || match[1]!.length > QUERY_LIMIT) return null
  const start = caret - match[1]!.length - 1
  if (input.mentions.some((m) => m.offset < caret && m.offset + m.length > start)) return null
  return { start, query: match[1]! }
}

/** Put a mention of `user` in place of `[start, end)`, with a space after it.
 *  `caret` is where the caret goes: past the space. */
export const insertKunChatMention = (
  input: KunChatInput,
  start: number,
  end: number,
  user: Pick<KunChatUser, 'id' | 'name'>
): KunChatInput & { caret: number } => {
  const label = `@${user.name}`
  const length = label.length
  const source = formatKunChatMarkdown(label, [
    { type: 'mention', offset: 0, length, user_id: user.id },
  ])
  const next = input.text[end]
  const spaced = next !== undefined && /\s/.test(next)
  const edited = editKunChatInput(input, start, end, spaced ? label : `${label} `)
  const at = edited.mentions.findIndex((m) => m.offset >= start)
  edited.mentions.splice(at < 0 ? edited.mentions.length : at, 0, { offset: start, length, source })
  return { ...edited, caret: start + length + (next === '\n' ? 0 : 1) }
}
