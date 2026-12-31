import { test } from 'node:test'
import assert from 'node:assert/strict'
import { layoutKunChatReactions, searchKunChatReactions } from './reactions.ts'
import { kunChatUserColor, KUN_CHAT_USER_COLORS } from './userColor.ts'

const option = (key: string, category?: string, keywords?: string[]) => ({
  key,
  emoji: '🙂',
  label: `标签 ${key}`,
  category,
  keywords,
})

test('sections follow the first appearance of each category, recent first, the rest last', () => {
  const layout = layoutKunChatReactions(
    [option('a', 'x'), option('b', 'y'), option('c', 'x'), option('d')],
    { columns: 8, recent: ['b', 'gone', 'b'] }
  )
  assert.deepEqual(
    layout.sections.map((s) => [s.type, s.category, s.first.key, s.top]),
    [
      ['recent', '', 'b', 0],
      ['category', 'x', 'a', 68],
      ['category', 'y', 'b', 136],
      ['other', '', 'd', 204],
    ]
  )
  assert.equal(layout.height, 272)
  assert.deepEqual(layout.cells.map((c) => c.id), ['0:b', '1:a', '1:c', '2:b', '3:d'])
  assert.deepEqual(layout.cells.map((c) => c.index), [0, 1, 2, 3, 4])
})

test('without categories there is one section and no header', () => {
  const layout = layoutKunChatReactions([option('a'), option('b'), option('c')], { columns: 2 })
  assert.deepEqual(layout.rows.map((r) => [r.type, r.top]), [['cells', 0], ['cells', 40]])
  assert.equal(layout.height, 80)
})

test('search reads the label, the emoji and the keywords, every word of it', () => {
  const options = [option('fire', 'x', ['Hot', '热']), option('ice', 'x', ['cold'])]
  const keys = (q: string) => searchKunChatReactions(options, q).map((o) => o.key)
  assert.deepEqual(keys('HOT'), ['fire'])
  assert.deepEqual(keys('标签 cold'), ['ice'])
  assert.deepEqual(keys('🙂'), ['fire', 'ice'])
  assert.deepEqual(keys('hot cold'), [])
  assert.deepEqual(keys('  '), ['fire', 'ice'])
})

test('a user keeps one name colour, and ids spread over all of them', () => {
  assert.equal(kunChatUserColor('1002'), kunChatUserColor('1002'))
  assert.notEqual(kunChatUserColor('1002'), kunChatUserColor('1003'))
  const seen = new Set(Array.from({ length: 200 }, (_, i) => kunChatUserColor(String(1000 + i))))
  assert.equal(seen.size, KUN_CHAT_USER_COLORS.length)
})
