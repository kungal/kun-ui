import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatKunChatMarkdown, parseKunChatMarkdown } from './markdown.ts'
import {
  collapseKunChatMentions,
  editKunChatInput,
  expandKunChatMentions,
  insertKunChatMention,
  kunChatMentionQuery,
  trackKunChatInput,
  type KunChatInput,
} from './mentions.ts'
import type { KunChatEntity } from './types.ts'

const plain = (text: string): KunChatInput => ({ text, mentions: [] })
const send = (input: KunChatInput) => parseKunChatMarkdown(expandKunChatMentions(input).source)
const mention = (offset: number, length: number, user_id: string): KunChatEntity => ({
  type: 'mention',
  offset,
  length,
  user_id,
})

// What the user sees at each mention, which no edit may change.
const shown = (input: KunChatInput) =>
  input.mentions.map((m) => input.text.slice(m.offset, m.offset + m.length))

const NAMES = [
  '鲲',
  'Kun Moe',
  'a[b]c',
  '[x](y)',
  'C:\\dir\\',
  '\\',
  '**bold**',
  '`code`',
  '```',
  '||spoiler||',
  '> quote',
  ')(',
  '😀',
  '*',
  '@@',
]

test('a mention shows as its name and is sent as an entity, whatever the name', () => {
  for (const name of NAMES) {
    const typed = insertKunChatMention(plain('嗨@'), 1, 2, { id: '42', name })
    assert.equal(typed.text, `嗨@${name} `, name)
    assert.equal(typed.caret, typed.text.length, name)
    assert.deepEqual(send(typed), {
      text: `嗨@${name} `,
      entities: [mention(1, name.length + 1, '42')],
    })
    // Kept as a draft, or sent and then edited: the same input comes back.
    const { text, entities } = send(typed)
    assert.deepEqual(collapseKunChatMentions(formatKunChatMarkdown(text, entities)), {
      text: typed.text,
      mentions: typed.mentions,
    })
  }
})

test('formatting around a mention stays markdown', () => {
  const source = '**早 [@鲲](mention:1)** ||[@Kun Moe](mention:2)||'
  const input = collapseKunChatMentions(source)
  assert.equal(input.text, '**早 @鲲** ||@Kun Moe||')
  assert.deepEqual(shown(input), ['@鲲', '@Kun Moe'])
  assert.equal(expandKunChatMentions(input).source, source)
})

test('backslashes before a mention stand for themselves', () => {
  for (const slashes of ['\\', '\\\\', '\\\\\\']) {
    const input = insertKunChatMention(plain(`${slashes}@`), slashes.length, slashes.length + 1, {
      id: '1',
      name: 'k',
    })
    assert.deepEqual(send(input), {
      text: `${slashes}@k `,
      entities: [mention(slashes.length, 2, '1')],
    })
  }
})

test('where the syntax has no mentions, it is its plain text', () => {
  const inCode = (() => {
    const at = insertKunChatMention(plain('`@'), 1, 2, { id: '1', name: 'k' })
    return editKunChatInput(at, at.text.length, at.text.length, '`')
  })()
  assert.equal(inCode.text, '`@k `')
  assert.deepEqual(expandKunChatMentions(inCode), { source: '`@k `', mentions: [] })
  // The input still knows it: without the backtick it is a mention again.
  const undone = editKunChatInput(inCode, inCode.text.length - 1, inCode.text.length, '')
  assert.equal(expandKunChatMentions(undone).source, '`[@k](mention:1) ')

  const target = { text: '[x](@a @b)', mentions: [
    { offset: 4, length: 2, source: '[@a](mention:1)' },
    { offset: 7, length: 2, source: '[@b](mention:2)' },
  ] }
  assert.deepEqual(expandKunChatMentions(target), { source: '[x](@a @b)', mentions: [] })
})

test('an edit moves, keeps or ends a mention', () => {
  const input = collapseKunChatMentions('a [@bob](mention:1) z')
  const after = (text: string, caret: number) => trackKunChatInput(input, text, caret)
  assert.deepEqual(shown(after('aa @bob z', 1)), ['@bob'])
  assert.deepEqual(shown(after('a @bob, z', 7)), ['@bob'])
  assert.deepEqual(shown(after('a @bo z', 5)), [])
  assert.deepEqual(shown(after('a @bxob z', 5)), [])
  assert.deepEqual(shown(after('', 0)), [])
})

test('the caret tells which of two equal characters was typed', () => {
  // "@" typed in front of "@bob", not inside it.
  const input = collapseKunChatMentions('[@bob](mention:1)')
  const next = trackKunChatInput(input, '@@bob', 1)
  assert.deepEqual(next.mentions, [{ offset: 1, length: 4, source: '[@bob](mention:1)' }])
  // One of the two b's before the mention deleted, not the mention's own.
  const twice = collapseKunChatMentions('bb[@bob](mention:1)')
  assert.deepEqual(shown(trackKunChatInput(twice, 'b@bob', 1)), ['@bob'])
})

test('an undo that leaves the caret elsewhere still keeps the mentions', () => {
  const input = collapseKunChatMentions('[@a](mention:1) xyz [@b](mention:2)')
  assert.deepEqual(shown(trackKunChatInput(input, '@a @b', 0)), ['@a', '@b'])
})

test('what is being typed after an @', () => {
  const at = (text: string, caret = text.length) => kunChatMentionQuery(plain(text), caret)
  assert.deepEqual(at('@'), { start: 0, query: '' })
  assert.deepEqual(at('@ku'), { start: 0, query: 'ku' })
  assert.deepEqual(at('你好@小明'), { start: 2, query: '小明' })
  assert.deepEqual(at('**@k'), { start: 2, query: 'k' })
  assert.deepEqual(at('a\n＠k'), { start: 2, query: 'k' })
  assert.deepEqual(at('hi @kun moe', 6), { start: 3, query: 'ku' })
  assert.equal(at('me@kungal.com'), null)
  assert.equal(at('@kun moe'), null)
  assert.equal(at('@\n'), null)
  assert.equal(at('no'), null)
  assert.equal(at('@ku', 0), null)
  assert.equal(at(`@${'很'.repeat(33)}`), null)
})

test('a finished mention does not complete again; a broken one does', () => {
  const done = insertKunChatMention(plain('@b'), 0, 2, { id: '1', name: '小明' })
  assert.equal(kunChatMentionQuery(done, 3), null)
  assert.equal(kunChatMentionQuery(done, 1), null)
  const broken = trackKunChatInput(done, '@小 ', 2)
  assert.deepEqual(kunChatMentionQuery(broken, 2), { start: 0, query: '小' })
  // An @ straight after one is a new one.
  assert.deepEqual(kunChatMentionQuery(editKunChatInput(done, 3, 4, '@x'), 5), { start: 3, query: 'x' })
})

test('one space after a mention, not two', () => {
  const user = { id: '1', name: 'k' }
  assert.deepEqual(
    [insertKunChatMention(plain('@ then'), 0, 1, user)].map((r) => [r.text, r.caret]),
    [['@k then', 3]]
  )
  assert.deepEqual(
    [insertKunChatMention(plain('@\nthen'), 0, 1, user)].map((r) => [r.text, r.caret]),
    [['@k\nthen', 2]]
  )
})

test('mentions stay in order when one goes in before another', () => {
  const input = collapseKunChatMentions('@ [@b](mention:2)')
  const next = insertKunChatMention(input, 0, 1, { id: '1', name: 'a' })
  assert.deepEqual(shown(next), ['@a', '@b'])
  assert.deepEqual(send(next).entities.map((e) => e.user_id), ['1', '2'])
})

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const PIECES = ['a', '中', '😀', ' ', '\n', '**', '*', '__', '~~', '||', '`', '```', '[', ']', '(', ')', '> ', '>', '\\', '\\\\', '@', '[x](https://a)', '[@old](mention:7)', '[](mention:8)', '\\[@no](mention:9)']

test('expand undoes collapse, exactly (random)', () => {
  const r = rng(20261225)
  let seen = 0
  for (let round = 0; round < 40000; round++) {
    const source = Array.from({ length: Math.floor(r() * 12) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('')
    const input = collapseKunChatMentions(source)
    seen += input.mentions.length
    const back = expandKunChatMentions(input)
    assert.equal(back.source, source)
    assert.deepEqual(back.mentions, input.mentions, source)
  }
  assert.ok(seen > 5000, `only ${seen} mentions`)
})

test('typing, deleting and mentioning keep text and mentions in step (random)', () => {
  const r = rng(42)
  const int = (n: number) => Math.floor(r() * n)
  let sent = 0
  for (let round = 0; round < 4000; round++) {
    let input = plain('')
    for (let step = 0; step < 14; step++) {
      const a = int(input.text.length + 1)
      const b = Math.min(input.text.length, a + (r() < 0.6 ? 0 : int(4)))
      if (r() < 0.3) {
        const name = NAMES[int(NAMES.length)]!
        const { caret, ...next } = insertKunChatMention(input, a, b, { id: String(100 + step), name })
        assert.ok(caret <= next.text.length)
        input = next
      } else {
        const piece = r() < 0.3 ? '' : PIECES[int(PIECES.length)]!
        const text = input.text.slice(0, a) + piece + input.text.slice(b)
        input = trackKunChatInput(input, text, a + piece.length)
        assert.equal(input.text, text)
      }
      let end = 0
      for (const m of input.mentions) {
        assert.ok(m.offset >= end)
        end = m.offset + m.length
        const { text } = parseKunChatMarkdown(m.source)
        assert.equal(input.text.slice(m.offset, end), text)
      }
    }
    const { source, mentions } = expandKunChatMentions(input)
    const message = parseKunChatMarkdown(source)
    const ours = message.entities.filter((e) => e.type === 'mention' && Number(e.user_id) >= 100)
    // A quote cuts a mention that spans its edge in two, so compare the
    // people mentioned and not the number of pieces.
    assert.deepEqual(
      [...new Set(ours.map((e) => e.user_id))],
      [...new Set(mentions.filter((m) => /mention:1\d\d\)$/.test(m.source)).map((m) => m.source.match(/(\d+)\)$/)![1]))],
      source
    )
    sent += ours.length
  }
  assert.ok(sent > 4000, `only ${sent} mentions`)
})
