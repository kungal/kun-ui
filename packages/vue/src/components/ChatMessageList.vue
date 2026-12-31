<script setup lang="ts">
import {
  computed,
  getCurrentInstance,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { useEventListener } from '@vueuse/core'
import {
  cn,
  groupKunChatMessages,
  kunChatMessageKey,
  sliceKunChatEntities,
  type KunChatForwardFrom,
  type KunChatListRow,
  type KunChatMessage,
  type KunChatPhoto,
  type KunChatReplyQuote,
  type KunChatSendStatus,
} from '@kungal/ui-core'
import KunAvatar from './Avatar.vue'
import KunIcon from './Icon.vue'
import KunLightbox from './Lightbox.vue'
import KunChatBubble from './ChatBubble.vue'
import KunChatCounter from './ChatCounter.vue'
import KunChatMessageMenu from './ChatMessageMenu.vue'
import { useKunUIConfig } from '../config/useKunUIConfig'
import { useKunLocale } from '../locale/useKunLocale'
import { useKunChatRowMotion, type KunChatRowChange } from '../composables/useKunChatRowMotion'
import { useKunChatSelection } from '../composables/useKunChatSelection'
import { useKunChatSwipeReply } from '../composables/useKunChatSwipeReply'
import { useKunLongPress } from '../composables/useKunLongPress'
import { useKunMessage } from '../composables/useKunMessage'
import { kunChatActionKey } from '../utils/chatActions'
import {
  formatKunChatDay,
  kunChatPlainText,
  kunChatSelectionRange,
  kunChatUserMap,
  resolveKunChatUser,
} from '../utils/chat'
import type {
  KunChatBubblePosition,
  KunChatMessageAction,
  KunChatMessageListProps,
  KunChatReactionClickDetail,
} from './types'

// The conversation's scrollback. The scroller is `flex-direction:
// column-reverse`, so its scroll origin is the bottom: it server-renders at
// the newest message with no JS, and anything that grows above the viewport —
// older pages, rows rendering in, images decoding — leaves the view where it
// is without a single scrollTop write, so an iOS momentum fling through
// history is never cut short (tweb stops pruning on Safari because "Safari
// cannot reset the scroll"). Only changes below the viewport move the view,
// and those are anchored by hand (see `correct`).
defineOptions({ name: 'KunChatMessageList' })

const props = withDefaults(defineProps<KunChatMessageListProps>(), {
  users: () => [],
  kind: 'direct',
  lastReadSeq: null,
  peerReadSeq: null,
  hasOlder: false,
  hasNewer: false,
  loadingOlder: false,
  loadingNewer: false,
  groupWindow: 600,
  reactionOptions: () => [],
  resolveMediaUrl: undefined,
  actions: undefined,
  unreadCount: undefined,
  mentionCount: 0,
  swipeToReply: true,
  doubleClickAction: 'reply',
  quickReaction: undefined,
  quickReactions: 7,
  recentReactions: () => [],
  selecting: false,
  senderTags: undefined,
  seen: null,
  timeZone: undefined,
  ariaLabel: undefined,
})

/** The seqs of the selected messages, ascending. Kept as it is when
 *  `selecting` turns off; clear it yourself. */
const selected = defineModel<number[]>('selected', { default: () => [] })

const emit = defineEmits<{
  /** Scrolled near the top while `hasOlder`: fetch the page before. */
  'load-older': []
  /** Scrolled near the bottom while `hasNewer`: fetch the page after. */
  'load-newer': []
  /** The scroll-down button was pressed while `hasNewer`: reload the newest
   *  page, then call `scrollToBottom()`. */
  latest: []
  /** Others' messages up to this seq have been on screen while the page was
   *  visible: mark them read. Only ever increases. */
  read: [seq: number]
  /** A reply target that is not loaded was clicked: load around it
   *  (`around_seq`), then call `scrollToSeq(seq)`. */
  jump: [seq: number]
  /** The @ button was pressed: find the next unread mention, then call
   *  `scrollToSeq(seq)`, loading around it first if that returns false. */
  'jump-mention': []
  /** A menu action, or a swipe or double click (`reply`). `detail.quote` is
   *  set for `quote`: the selected part of the message. `copy` has already
   *  been done. */
  action: [action: string, message: KunChatMessage, detail: { quote?: KunChatReplyQuote }]
  /** Set the viewer's reaction on a message, or remove it (null). */
  react: [message: KunChatMessage, reaction: string | null]
  /** A reaction chip was right-clicked or long-pressed: show who reacted.
   *  Without a listener the message's menu opens. */
  'reaction-click': [message: KunChatMessage, detail: KunChatReactionClickDetail]
  /** An answer to a poll: the chosen option ids, empty to take it back. Show
   *  it by updating `message.poll`. */
  vote: [message: KunChatMessage, optionIds: number[]]
  /** A result was clicked in a poll that is not anonymous: show who chose it. */
  'poll-voters': [message: KunChatMessage, optionId: number]
  /** "Forwarded from …" was clicked. */
  'forward-click': [from: KunChatForwardFrom, event: MouseEvent]
  /** The menu opened on a message, e.g. to fetch `seen` for it. */
  'menu-open': [message: KunChatMessage]
  /** The menu closed. */
  'menu-close': []
  /** The menu's "read by" row was chosen. */
  'seen-click': [message: KunChatMessage]
  /** Resend a failed message. */
  retry: [message: KunChatMessage]
  /** A sender's avatar or name was clicked. */
  'user-click': [userId: string, event: MouseEvent]
  /** A mention in a message was clicked. */
  mention: [userId: string, event: MouseEvent]
  /** A link in a message was clicked. */
  link: [url: string, event: MouseEvent]
}>()

defineSlots<{
  /** Above the first message once there is no older history, e.g. "this is
   *  the start of your conversation". */
  start?: () => unknown
  /** Shown when there are no messages. */
  empty?: () => unknown
  /** Below the last message, e.g. a typing bubble. */
  footer?: () => unknown
}>()

const config = useKunUIConfig()
const { t, locale } = useKunLocale()

const users = computed(() => kunChatUserMap(props.users))
const sections = computed(() =>
  groupKunChatMessages(props.messages, {
    currentUserId: props.currentUserId,
    lastReadSeq: props.lastReadSeq,
    groupWindow: props.groupWindow,
    timeZone: props.timeZone,
  })
)
type MessageRow = Extract<KunChatListRow, { type: 'message' }>
const rowsByKey = computed(() => {
  const map = new Map<string, Exclude<KunChatListRow, { type: 'unread' }>>()
  for (const day of sections.value) {
    for (const row of day.rows) if (row.type !== 'unread') map.set(row.key, row)
  }
  return map
})
const rowKeyBySeq = computed(() => {
  const map = new Map<number, string>()
  for (const [key, row] of rowsByKey.value) {
    const members = row.type === 'message' ? row.messages : [row.message]
    for (const m of members) if (m.seq > 0) map.set(m.seq, key)
  }
  return map
})
const bySeq = computed(() => new Map(props.messages.filter((m) => m.seq > 0).map((m) => [m.seq, m])))
const resolveMessage = (seq: number) => bySeq.value.get(seq)

const position = (row: MessageRow): KunChatBubblePosition =>
  row.groupStart && row.groupEnd ? 'single' : row.groupStart ? 'first' : row.groupEnd ? 'last' : 'middle'

const statusOf = (row: MessageRow): KunChatSendStatus | undefined => {
  if (!row.own) return undefined
  const m = row.messages[row.messages.length - 1]!
  if (m.status) return m.status
  return props.peerReadSeq != null && m.seq > 0 && m.seq <= props.peerReadSeq ? 'read' : 'sent'
}

const dayLabel = (date: Date) => formatKunChatDay(date, locale.code, t, props.timeZone)
const sender = (id: string) => resolveKunChatUser(users.value, id, t)
const profileHref = (id: string) => config.userLinkTemplate.replace('{id}', encodeURIComponent(id))
const linkBinding = (href: string) =>
  typeof config.linkComponent === 'string' ? { href } : { to: href }

const root = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const content = ref<HTMLElement | null>(null)
const topSentinel = ref<HTMLElement | null>(null)
const bottomSentinel = ref<HTMLElement | null>(null)

// telegram-tt's BOTTOM_THRESHOLD and FAB_THRESHOLD.
const BOTTOM_THRESHOLD = 50
const distanceFromBottom = () => {
  const el = scroller.value
  // Scroll offsets in a column-reverse scroller run from 0 at the bottom
  // down to negative values going up, in every current engine.
  return el ? Math.max(0, -el.scrollTop) : 0
}
const atBottom = ref(true)

const rowEls = () =>
  Array.from(content.value?.querySelectorAll<HTMLElement>('[data-kun-row]') ?? [])

const rowEl = (key: string) =>
  content.value?.querySelector<HTMLElement>(`[data-kun-row="${CSS.escape(key)}"]`) ?? null

const motion = useKunChatRowMotion({ root, scroller, content, rows: rowEls, rowEl })

// The anchor is the lowest row whose top is inside the viewport; keeping its
// top fixed is what "nothing below me moves me" means in a bottom-origin
// scroller. Found by bisection, since a long list has thousands of rows.
let anchor: { el: HTMLElement; top: number } | null = null
const pickAnchor = () => {
  const el = scroller.value
  if (!el) return
  const rows = rowEls()
  const viewBottom = el.getBoundingClientRect().bottom
  let lo = 0
  let hi = rows.length - 1
  let found = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (motion.topOf(rows[mid]!) < viewBottom) {
      found = mid
      lo = mid + 1
    } else {
      hi = mid - 1
    }
  }
  const row = rows[found]
  anchor = row ? { el: row, top: motion.topOf(row) } : null
}

// A correction moves nothing on screen, so the message menu must not take its
// scroll event for the reader's: `data-kun-adjusting` marks the scroller until
// that event has been dispatched (scroll events run before the next frame's
// animation callbacks).
const markAdjusting = (el: HTMLElement) => {
  el.dataset.kunAdjusting = ''
  requestAnimationFrame(() => requestAnimationFrame(() => delete el.dataset.kunAdjusting))
}

let stuck = true
const correct = () => {
  const el = scroller.value
  if (!el) return
  if (stuck) {
    if (el.scrollTop !== 0) {
      markAdjusting(el)
      el.scrollTop = 0
    }
  } else if (anchor?.el.isConnected) {
    const delta = motion.topOf(anchor.el) - anchor.top
    if (Math.abs(delta) >= 0.5) {
      markAdjusting(el)
      el.scrollTop += delta
    }
  }
  pickAnchor()
}

let scrollFrame = 0
const onScroll = () => {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    const d = distanceFromBottom()
    atBottom.value = d <= BOTTOM_THRESHOLD
    stuck = atBottom.value && !props.hasNewer
    pickAnchor()
    checkEdges()
  })
}

const scrollToBottom = (behavior: ScrollBehavior = 'auto') => {
  const el = scroller.value
  if (!el) return
  stuck = !props.hasNewer
  el.scrollTo({ top: 0, behavior })
}

const highlighted = ref<string | null>(null)
let highlightTimer: ReturnType<typeof setTimeout> | undefined

const offsetToShow = (row: HTMLElement, place: 'center' | 'top', margin: number) => {
  const box = scroller.value!.getBoundingClientRect()
  const top = motion.topOf(row)
  const { height } = row.getBoundingClientRect()
  // Centred when it fits, else its top just under the top edge (telegram-tt).
  if (place === 'center' && height <= box.height - 2 * margin) {
    return top - box.top - (box.height - height) / 2
  }
  return top - box.top - margin
}

/**
 * Scroll a loaded message into view and flash it — for a reply, a pinned
 * message, a search hit. Returns false when the message is not loaded; load
 * around it and call again.
 */
const scrollToSeq = (
  seq: number,
  options: { highlight?: boolean; behavior?: ScrollBehavior } = {}
): boolean => {
  const key = rowKeyBySeq.value.get(seq)
  const row = key ? rowEl(key) : null
  const el = scroller.value
  if (!key || !row || !el) return false
  stuck = false
  const offset = offsetToShow(row, 'center', 20)
  // A long way off, rows between here and there have estimated heights until
  // they render, so land first, let them settle, then correct.
  if (Math.abs(offset) > el.clientHeight * 2) {
    el.scrollBy({ top: offset })
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.scrollBy({ top: offsetToShow(row, 'center', 20) })
        pickAnchor()
      })
    )
  } else {
    el.scrollBy({ top: offset, behavior: options.behavior ?? 'smooth' })
  }
  if (options.highlight !== false) {
    highlighted.value = key
    clearTimeout(highlightTimer)
    highlightTimer = setTimeout(() => (highlighted.value = null), 1500)
  }
  return true
}

const onReplyClick = (seq: number) => {
  if (!scrollToSeq(seq)) emit('jump', seq)
}

// The unread divider 10 px under the top edge (telegram-tt's
// UNREAD_DIVIDER_TOP), or the bottom — which a bottom-origin scroller already
// is, from the server's HTML on.
let positioned = false
const positionInitially = () => {
  if (positioned || !props.messages.length || !scroller.value) return
  positioned = true
  const divider = content.value?.querySelector<HTMLElement>('[data-kun-unread]')
  if (divider) {
    stuck = false
    const el = scroller.value
    el.scrollBy({ top: offsetToShow(divider, 'top', 10) })
    // Rows between the bottom and the divider had estimated heights until
    // this scroll rendered them; land again once they have their own.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!divider.isConnected) return
        el.scrollBy({ top: offsetToShow(divider, 'top', 10) })
        pickAnchor()
      })
    )
  }
  atBottom.value = distanceFromBottom() <= BOTTOM_THRESHOLD
  stuck = atBottom.value && !props.hasNewer
  pickAnchor()
}

let olderPending = false
let newerPending = false
const EDGE_MARGIN = 800

const checkEdges = () => {
  const el = scroller.value
  if (!el) return
  const box = el.getBoundingClientRect()
  const top = topSentinel.value?.getBoundingClientRect()
  const bottom = bottomSentinel.value?.getBoundingClientRect()
  if (props.hasOlder && !props.loadingOlder && !olderPending && top && top.bottom > box.top - EDGE_MARGIN) {
    olderPending = true
    emit('load-older')
  }
  if (props.hasNewer && !props.loadingNewer && !newerPending && bottom && bottom.top < box.bottom + EDGE_MARGIN) {
    newerPending = true
    emit('load-newer')
  }
}
// A request is answered by the loading flag coming back down, or — for a site
// that binds no loading flag — by the edge message changing. Either way, look
// at the edges again: the page that arrived may not have filled the view.
const edgeKey = (m: KunChatMessage | undefined) => (m ? kunChatMessageKey(m) : '')
watch(
  () => [props.loadingOlder, props.hasOlder, edgeKey(props.messages[0])],
  () => {
    olderPending = false
    nextTick(checkEdges)
  }
)
watch(
  () => [props.loadingNewer, props.hasNewer, edgeKey(props.messages[props.messages.length - 1])],
  () => {
    newerPending = false
    nextTick(checkEdges)
  }
)

const readUpTo = ref(props.lastReadSeq ?? 0)
watch(
  () => props.lastReadSeq,
  (seq) => {
    if (seq != null && seq > readUpTo.value) readUpTo.value = seq
  }
)
const visibleUnread = new Set<number>()
let readObserver: IntersectionObserver | null = null
let readFrame = 0

const flushRead = () => {
  readFrame = 0
  if (document.visibilityState !== 'visible' || !visibleUnread.size) return
  const max = Math.max(...visibleUnread)
  visibleUnread.clear()
  if (max > readUpTo.value) {
    readUpTo.value = max
    emit('read', max)
  }
}
const onVisibility = () => {
  if (document.visibilityState !== 'visible') return
  // Markers that were already on screen while the page was hidden never
  // fire again; look for them now.
  const box = scroller.value?.getBoundingClientRect()
  content.value?.querySelectorAll<HTMLElement>('[data-kun-read]').forEach((m) => {
    const r = m.getBoundingClientRect()
    if (box && r.top >= box.top && r.bottom <= box.bottom) visibleUnread.add(Number(m.dataset.kunRead))
  })
  flushRead()
}
const observeMarkers = () => {
  if (!readObserver) return
  readObserver.disconnect()
  content.value?.querySelectorAll('[data-kun-read]').forEach((m) => readObserver!.observe(m))
}

// Service messages count as unread too (the server counts them), so they
// carry a read marker like any other row from someone else.
const unreadSeq = (row: Exclude<KunChatListRow, { type: 'unread' }>) => {
  const members = row.type === 'message' ? row.messages : [row.message]
  if (row.message.sender_id === props.currentUserId) return null
  const seq = Math.max(...members.map((m) => m.seq))
  return seq > readUpTo.value ? seq : null
}

const localUnread = computed(
  () =>
    props.messages.filter(
      (m) => m.sender_id !== props.currentUserId && m.seq > readUpTo.value
    ).length
)
const fabCount = computed(() => props.unreadCount ?? localUnread.value)
const showFab = computed(() => !atBottom.value || props.hasNewer)

const onFab = () => {
  if (props.hasNewer) emit('latest')
  else scrollToBottom('smooth')
}

const announcements = ref<{ id: string; text: string }[]>([])
let lastKey: string | null = null

// Another conversation in the same instance (a site that does not re-key the
// list) is a fresh open: position it again, forget the old one's reading.
watch(
  () => props.messages[0]?.conversation_id,
  (next, prev) => {
    if (prev === undefined || next === prev) return
    positioned = false
    lastKey = null
    readUpTo.value = props.lastReadSeq ?? 0
    announcements.value = []
    visibleUnread.clear()
  },
  { flush: 'pre' }
)

// Whether the list stopped short of the newest message before this update:
// then whatever arrived at the end is a page of history, not live traffic.
let newerBefore = props.hasNewer

// What the last render left on screen, to tell a message that came or went
// while the list was open from a page of history.
let knownRows: ReadonlySet<string> = new Set()
const FRESH_LIMIT = 5
const GONE_LIMIT = 10
const changeSince = (appended: KunChatMessage[]): KunChatRowChange | null => {
  const rows = rowsByKey.value
  const fresh = [...rows.keys()].filter((key) => !knownRows.has(key))
  const gone = [...knownRows].filter((key) => !rows.has(key)).length
  if (!fresh.length && !gone) return { type: 'reflow' }
  if (!fresh.length) return gone <= GONE_LIMIT ? { type: 'remove' } : null
  const live = new Set(appended.map(kunChatMessageKey))
  if (gone || fresh.length > FRESH_LIMIT || !fresh.every((key) => live.has(key))) return null
  const last = rows.get(fresh[fresh.length - 1]!)
  return { type: 'append', own: last?.type === 'message' && last.own, keys: fresh }
}

// `deep: 1`: a site may push into its array rather than replace it.
watch(
  () => props.messages,
  () => {
    pickAnchor()
    if (positioned) motion.capture((key) => !rowsByKey.value.has(key))
  },
  { flush: 'pre', deep: 1 }
)
watch(
  () => props.messages,
  (messages) => {
    const newLast = messages[messages.length - 1]
    const prevIndex = lastKey ? messages.findIndex((m) => kunChatMessageKey(m) === lastKey) : -1
    const appended = prevIndex >= 0 && !newerBefore ? messages.slice(prevIndex + 1) : []
    lastKey = newLast ? kunChatMessageKey(newLast) : null
    newerBefore = props.hasNewer

    const sending = appended.some((m) => m.sender_id === props.currentUserId && m.status === 'sending')
    const last = positioned ? changeSince(appended) : null
    // Below the view nothing is seen arriving.
    const change = last?.type === 'append' && !stuck && !sending ? null : last
    if (change?.type === 'append') motion.settle(change.keys)
    if (!positioned) {
      positionInitially()
    } else if (sending) {
      // Sending takes you to your message, wherever you were. Only a pending
      // send: the viewer's messages also arrive from their other devices.
      scrollToBottom()
      pickAnchor()
    } else {
      correct()
    }
    // A tick later: sending empties the composer, which shrinks and gives the
    // list its room only then.
    nextTick(() => motion.run(change))
    knownRows = new Set(rowsByKey.value.keys())

    const incoming = appended.filter((m) => m.sender_id !== props.currentUserId && m.kind === 'message')
    if (incoming.length) {
      announcements.value = [
        ...announcements.value,
        ...incoming.map((m) => ({
          id: kunChatMessageKey(m),
          text: t('chat.senderPrefix', { name: sender(m.sender_id).name }) + kunChatPlainText(m, t),
        })),
      ].slice(-3)
    }
    observeMarkers()
    checkEdges()
  },
  { flush: 'post', deep: 1 }
)
watch(
  () => props.hasNewer,
  (v) => (newerBefore = v),
  { flush: 'post' }
)

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  lastKey = props.messages.length ? kunChatMessageKey(props.messages[props.messages.length - 1]!) : null
  knownRows = new Set(rowsByKey.value.keys())
  positionInitially()
  // Content grows and shrinks on its own too — photos decode, rows render in,
  // reactions land. The observer runs after layout and before paint, so the
  // correction is never seen.
  resizeObserver = new ResizeObserver(() => correct())
  if (content.value) resizeObserver.observe(content.value)
  readObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visibleUnread.add(Number((e.target as HTMLElement).dataset.kunRead))
      }
      if (!readFrame) readFrame = requestAnimationFrame(flushRead)
    },
    { root: scroller.value }
  )
  observeMarkers()
  document.addEventListener('visibilitychange', onVisibility)
  checkEdges()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  readObserver?.disconnect()
  document.removeEventListener('visibilitychange', onVisibility)
  cancelAnimationFrame(scrollFrame)
  cancelAnimationFrame(readFrame)
  clearTimeout(highlightTimer)
})

const menu = shallowRef<{
  message: KunChatMessage
  own: boolean
  position: { x: number; y: number }
  /** The bubble, for a long press: the menu opens around it. */
  anchor: HTMLElement | null
  actions: KunChatMessageAction[]
  quote: KunChatReplyQuote | null
  selection: string
} | null>(null)

const rowFromEvent = (event: Event) => {
  const el = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-kun-row]')
  const row = el ? rowsByKey.value.get(el.dataset.kunRow!) : undefined
  return el && row && row.type === 'message' ? { el, row } : null
}

const actionsOf = (row: MessageRow): KunChatMessageAction[] =>
  props.actions?.(row.message, row.own) ?? ['reply', 'copy']
const canReply = (row: MessageRow) => actionsOf(row).some((a) => kunChatActionKey(a) === 'reply')

const openMenu = (el: HTMLElement, row: MessageRow, x: number, y: number, touch = false) => {
  const message = row.message
  const range = message.text ? kunChatSelectionRange(el) : null
  const quote = range
    ? { ...sliceKunChatEntities(message.text, message.entities, range[0], range[1]), offset: range[0] }
    : null
  const status = statusOf(row)
  const sticker = message.media?.type === 'sticker'
  const actions = actionsOf(row).filter((a) => {
    const key = kunChatActionKey(a)
    if (sticker && (key === 'edit' || key === 'quote' || key === 'copy')) return false
    if (key === 'copy') return !!message.text
    if (key === 'quote') return !!quote
    if (key === 'retry') return status === 'failed'
    return true
  })
  menu.value = {
    message,
    own: row.own,
    position: { x, y },
    anchor: touch ? el.querySelector<HTMLElement>('.kun-chat-bubble') : null,
    actions,
    quote,
    selection: quote?.text ?? '',
  }
  emit('menu-open', message)
}
const closeMenu = () => {
  if (!menu.value) return
  menu.value = null
  emit('menu-close')
}

const onMenuSelect = async (action: string) => {
  const current = menu.value
  if (!current) return
  if (action === 'copy') {
    try {
      await navigator.clipboard.writeText(current.selection || current.message.text)
      useKunMessage(t('chatMenu.copied'), 'success')
    } catch (err) {
      console.error('[KunUI] copy failed:', err)
    }
  }
  if (action === 'retry') {
    emit('retry', current.message)
    return
  }
  emit('action', action, current.message, action === 'quote' && current.quote ? { quote: current.quote } : {})
}

const currentReaction = computed(
  () => menu.value?.message.reactions.find((r) => r.reacted)?.reaction ?? null
)

const selectableSeqs = (key: string) => {
  const row = rowsByKey.value.get(key)
  return row?.type === 'message' ? row.messages.map((m) => m.seq).filter((seq) => seq > 0) : []
}
const {
  mounted: checksMounted,
  on: checksOn,
  isSelected,
  toggle: toggleRow,
  startDrag,
  dragged,
} = useKunChatSelection({
  selecting: () => props.selecting,
  selected,
  rows: rowEls,
  seqsOf: selectableSeqs,
})
watch(
  () => props.selecting,
  (selecting) => {
    if (selecting) closeMenu()
  }
)

const INTERACTIVE = 'a, button, input, textarea, select, summary, video, [data-kun-chip]'
const inBubble = (event: Event) => !!(event.target as HTMLElement).closest('.kun-chat-bubble')
const isInteractive = (event: Event) => !!(event.target as HTMLElement).closest(INTERACTIVE)

const press = useKunLongPress({
  enabled: (event) => {
    if (props.selecting || !rowFromEvent(event)) return false
    // A link keeps the browser's own menu: open in a new tab, copy the address.
    const onLink = event.type === 'contextmenu' && (event.target as HTMLElement).closest('a[href]')
    return !onLink || !!window.getSelection()?.toString()
  },
  onMenu: (event, target) => {
    const el = target.closest<HTMLElement>('[data-kun-row]')
    const row = el ? rowsByKey.value.get(el.dataset.kunRow!) : undefined
    if (!el || row?.type !== 'message') return
    touch = null
    if (event.type !== 'contextmenu') openMenu(el, row, event.clientX, event.clientY, true)
    // The context-menu key fires this too, with no pointer position to use.
    else if (event.button !== 2 && !event.ctrlKey && target === el) menuAtRow(el, row)
    else openMenu(el, row, event.clientX, event.clientY)
  },
})

const swipe = useKunChatSwipeReply({
  canReply: (el) => {
    const row = rowsByKey.value.get(el.dataset.kunRow!)
    return row?.type === 'message' && canReply(row)
  },
  reply: (el) => {
    const row = rowsByKey.value.get(el.dataset.kunRow!)
    if (row?.type === 'message') emit('action', 'reply', row.message, {})
  },
})

const doubleReact = (row: MessageRow) => {
  const key = props.quickReaction ?? props.reactionOptions[0]?.key
  if (!key || row.message.seq <= 0) return
  const current = row.message.reactions.find((r) => r.reacted)?.reaction
  emit('react', row.message, current === key ? null : key)
}

const DOUBLE_TAP_MS = 300
let touch: { id: number; x: number; y: number; el: HTMLElement; row: MessageRow; mode: 'pending' | 'swipe' | 'scroll' } | null =
  null
let lastTap: { key: string; at: number } | null = null
let pointer = 'mouse'
let swallowClick = false

const onPointerDown = (event: PointerEvent) => {
  // A swipe ends without a click (Chrome 153 fires none after a horizontal
  // drag on a `pan-y` element), so a flag it left must not eat this press.
  swallowClick = false
  pointer = event.pointerType
  const hit = rowFromEvent(event)
  if (props.selecting) {
    if (hit) startDrag(event, hit.row.key)
    return
  }
  press.pointerdown(event)
  if (event.pointerType === 'mouse' || !hit) return
  touch = { id: event.pointerId, x: event.clientX, y: event.clientY, ...hit, mode: 'pending' }
}

const onPointerMove = (event: PointerEvent) => {
  press.pointermove(event)
  if (!touch || event.pointerId !== touch.id) return
  const dx = event.clientX - touch.x
  const dy = event.clientY - touch.y
  if (touch.mode === 'pending') {
    const axis = swipe.axisOf(dx, dy)
    if (!axis) return
    const canSwipe =
      props.swipeToReply &&
      !swipe.startsAtEdge(touch.x) &&
      !(event.target as HTMLElement).closest('pre') &&
      canReply(touch.row)
    touch.mode = axis === 'swipe' && canSwipe ? 'swipe' : 'scroll'
    if (touch.mode === 'swipe') swipe.begin(touch.el)
  }
  if (touch.mode === 'swipe') swipe.move(-dx - swipe.lockDistance)
}

const endPress = (event: PointerEvent) => {
  const up = event.type === 'pointerup'
  if (up) press.pointerup(event)
  else press.pointercancel()
  if (!touch || event.pointerId !== touch.id) return
  const { mode, row } = touch
  touch = null
  if (mode === 'swipe') {
    swallowClick = true
    swipe.release(up)
    return
  }
  if (!up || mode !== 'pending' || props.doubleClickAction !== 'react' || isInteractive(event)) return
  if (lastTap?.key === row.key && event.timeStamp - lastTap.at < DOUBLE_TAP_MS) {
    lastTap = null
    doubleReact(row)
  } else {
    lastTap = { key: row.key, at: event.timeStamp }
  }
}

useEventListener(
  () => (props.swipeToReply && !props.selecting ? scroller.value : null),
  'wheel',
  (event: WheelEvent) => {
    const hit = rowFromEvent(event)
    swipe.onWheel(event, hit?.el ?? null)
  },
  { passive: false }
)

// Beside a bubble, the second press would select the nearest word of it.
const onMouseDown = (event: MouseEvent) => {
  if (event.detail < 2 || props.selecting || props.doubleClickAction === 'none' || !rowFromEvent(event)) return
  if (props.doubleClickAction === 'react' || !inBubble(event)) event.preventDefault()
}
// A selected row's drag came out as a native one in Chrome 153, `dragstart` and
// then `pointercancel`, with nothing draggable under the pointer.
const onDragStart = (event: DragEvent) => {
  if (props.selecting) event.preventDefault()
}
const onDoubleClick = (event: MouseEvent) => {
  const hit = rowFromEvent(event)
  if (!hit || pointer !== 'mouse' || props.selecting || isInteractive(event)) return
  if (props.doubleClickAction === 'react') {
    doubleReact(hit.row)
  } else if (props.doubleClickAction === 'reply' && canReply(hit.row)) {
    if (inBubble(event) && window.getSelection()?.toString().trim()) return
    emit('action', 'reply', hit.row.message, {})
  }
}

const onClickCapture = (event: MouseEvent) => {
  if (props.selecting) {
    event.preventDefault()
    event.stopPropagation()
    const hit = rowFromEvent(event)
    if (hit && !dragged()) toggleRow(hit.row.key)
    return
  }
  if (!swallowClick) return
  swallowClick = false
  event.preventDefault()
  event.stopPropagation()
}

const instance = getCurrentInstance()
const inspectListener = (message: KunChatMessage) =>
  instance?.vnode.props?.onReactionClick
    ? (detail: KunChatReactionClickDetail) => emit('reaction-click', message, detail)
    : undefined

const photos = computed(() =>
  props.messages.filter((m) => m.media?.type === 'photo') as (KunChatMessage & { media: KunChatPhoto })[]
)
const lightboxOpen = ref(false)
const lightboxIndex = ref(0)
const lightboxImages = computed(() =>
  photos.value.map((m) => ({
    src: props.resolveMediaUrl?.(m.media, 'original') ?? m.media.url ?? '',
    alt: t('chat.photoFrom', { name: sender(m.sender_id).name }),
  }))
)
const openPhoto = (row: MessageRow, index: number) => {
  const target = row.messages[index] ?? row.message
  const at = photos.value.findIndex((m) => kunChatMessageKey(m) === kunChatMessageKey(target))
  if (at < 0) return
  lightboxIndex.value = at
  lightboxOpen.value = true
}

// Keyboard: one row is in the tab order (the one last focused, else the
// newest), ↑/↓/Home/End move between rows, and Enter, Shift+F10 or the
// context-menu key opens the menu — the only way to reply to or react to a
// text-only message without a pointer.
const focusKey = ref<string | null>(null)
const lastRowKey = computed(() => {
  const days = sections.value
  for (let d = days.length - 1; d >= 0; d--) {
    const rows = days[d]!.rows
    for (let r = rows.length - 1; r >= 0; r--) if (rows[r]!.type !== 'unread') return rows[r]!.key
  }
  return null
})
const activeKey = computed(() =>
  focusKey.value && rowsByKey.value.has(focusKey.value) ? focusKey.value : lastRowKey.value
)
const menuAtRow = (el: HTMLElement, row: MessageRow) => {
  const r = (el.querySelector('.kun-chat-bubble') ?? el).getBoundingClientRect()
  openMenu(el, row, r.left + 16, r.bottom - 8)
}
const onFocusIn = (event: FocusEvent) => {
  const el = event.target as HTMLElement
  if (el.matches('[data-kun-row]')) focusKey.value = el.dataset.kunRow!
}
const onRowKeydown = (event: KeyboardEvent) => {
  const el = event.target as HTMLElement
  if (!el.matches('[data-kun-row]')) return
  if (props.selecting && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault()
    toggleRow(el.dataset.kunRow!)
    return
  }
  const rows = rowEls()
  const go = (i: number) => rows[Math.max(0, Math.min(rows.length - 1, i))]?.focus()
  const i = rows.indexOf(el)
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault()
    go(i + (event.key === 'ArrowUp' ? -1 : 1))
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault()
    go(event.key === 'Home' ? 0 : rows.length - 1)
  } else if (event.key === 'Enter' || (event.key === 'F10' && event.shiftKey)) {
    const hit = rowFromEvent(event)
    if (!hit) return
    event.preventDefault()
    menuAtRow(hit.el, hit.row)
  }
}

defineExpose({
  scrollToSeq,
  scrollToBottom,
  /** Whether the view is at the newest message. */
  atBottom,
})
</script>

<template>
  <div ref="root" class="kun-chat-message-list relative flex min-h-0 flex-col">
    <div
      ref="scroller"
      role="region"
      :aria-label="ariaLabel ?? t('chat.messages')"
      class="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
      :style="{
        display: 'flex',
        flexDirection: 'column-reverse',
        overflowAnchor: 'none',
        overflowY: menu?.anchor ? 'hidden' : undefined,
      }"
      @scroll.passive="onScroll"
    >
      <div
        ref="content"
        class="flex flex-col py-2"
        :data-group="kind === 'group' || undefined"
        :data-checks="checksMounted || undefined"
        :data-selecting="checksOn || undefined"
        :style="{ userSelect: selecting ? 'none' : undefined }"
        @contextmenu="press.contextmenu"
        @mousedown="onMouseDown"
        @dblclick="onDoubleClick"
        @dragstart="onDragStart"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="endPress"
        @pointercancel="endPress"
        @click.capture="onClickCapture"
        @keydown="onRowKeydown"
        @focusin="onFocusIn"
      >
        <div ref="topSentinel" class="h-px shrink-0" aria-hidden="true" />
        <div v-if="loadingOlder" class="text-default-500 flex justify-center py-3">
          <KunIcon name="svg-spinners:90-ring-with-bg" class="text-xl" :aria-label="t('chat.loading')" />
        </div>
        <slot v-else-if="!hasOlder && messages.length" name="start" />
        <div v-if="!messages.length && !loadingOlder" class="text-foreground-muted py-10 text-center text-sm">
          <slot name="empty">{{ t('chat.empty') }}</slot>
        </div>

        <section v-for="day in sections" :key="day.key" class="relative">
          <div data-kun-day class="pointer-events-none sticky top-2 z-10 flex justify-center py-1.5">
            <span class="bg-content1 text-default-600 rounded-full px-3 py-0.5 text-xs font-medium shadow-kun-sm">
              {{ dayLabel(day.date) }}
            </span>
          </div>

          <template v-for="row in day.rows" :key="row.key">
            <div
              v-if="row.type === 'unread'"
              data-kun-unread
              class="bg-default/15 text-default-text my-2 py-1 text-center text-xs font-medium"
            >
              {{ t('chat.unreadDivider') }}
            </div>

            <div
              v-else-if="row.type === 'service'"
              :data-kun-row="row.key"
              role="article"
              :tabindex="row.key === activeKey ? 0 : -1"
              :class="
                cn(
                  'kun-chat-row relative py-1.5 outline-none focus-visible:bg-primary/10',
                  highlighted === row.key && 'kun-chat-row-flash'
                )
              "
            >
              <KunChatBubble
                :message="row.message"
                :users="props.users"
                :current-user-id="currentUserId"
                :resolve-message="resolveMessage"
              />
              <span
                v-if="unreadSeq(row) !== null"
                :data-kun-read="unreadSeq(row)"
                aria-hidden="true"
                class="pointer-events-none absolute bottom-0 left-0 h-px w-px"
              />
            </div>

            <div
              v-else
              :data-kun-row="row.key"
              :data-kun-own="row.own ? '' : undefined"
              :data-selected="(checksMounted && isSelected(selectableSeqs(row.key))) || undefined"
              :role="selecting && selectableSeqs(row.key).length ? 'checkbox' : 'article'"
              :aria-checked="
                selecting && selectableSeqs(row.key).length ? isSelected(selectableSeqs(row.key)) : undefined
              "
              :tabindex="row.key === activeKey ? 0 : -1"
              :class="
                cn(
                  'kun-chat-row relative px-2 outline-none focus-visible:bg-primary/10 sm:px-3',
                  row.groupEnd ? 'pb-2' : 'pb-0.5',
                  selecting && 'cursor-pointer',
                  highlighted === row.key && 'kun-chat-row-flash'
                )
              "
            >
              <div
                data-kun-swipe
                :class="cn('flex items-end gap-2', row.own ? 'flex-row-reverse' : 'flex-row')"
              >
                <div v-if="kind === 'group' && !row.own" class="w-8 shrink-0">
                  <template v-if="row.groupEnd">
                    <KunAvatar
                      v-if="sender(row.message.sender_id).deleted"
                      :user="sender(row.message.sender_id).avatarUser"
                      :is-navigation="false"
                    />
                    <component
                      :is="config.linkComponent"
                      v-else
                      v-bind="linkBinding(profileHref(row.message.sender_id))"
                      class="block rounded-full"
                      :aria-label="sender(row.message.sender_id).name"
                      @click.capture="(e: MouseEvent) => emit('user-click', row.message.sender_id, e)"
                    >
                      <KunAvatar :user="sender(row.message.sender_id).avatarUser" :is-navigation="false" />
                    </component>
                  </template>
                </div>
                <KunChatBubble
                  :message="row.message"
                  :album="row.messages.length > 1 ? row.messages : null"
                  :own="row.own"
                  :users="props.users"
                  :current-user-id="currentUserId"
                  :show-sender="kind === 'group' && !row.own && row.groupStart"
                  :sender-tag="senderTags?.[row.message.sender_id]"
                  :position="position(row)"
                  :status="statusOf(row)"
                  :reaction-options="reactionOptions"
                  :resolve-media-url="resolveMediaUrl"
                  :resolve-message="resolveMessage"
                  :time-zone="timeZone"
                  :lightbox="false"
                  :onReactionClick="inspectListener(row.message)"
                  @vote="(m, ids) => emit('vote', m, ids)"
                  @poll-voters="(m, id) => emit('poll-voters', m, id)"
                  @forward-click="(from, e) => emit('forward-click', from, e)"
                  @reply-click="onReplyClick"
                  @react="(r) => emit('react', row.message, r)"
                  @retry="emit('retry', row.messages[row.messages.length - 1]!)"
                  @photo-click="(i) => openPhoto(row, i)"
                  @user-click="(id, e) => emit('user-click', id, e)"
                  @mention="(id, e) => emit('mention', id, e)"
                  @link="(url, e) => emit('link', url, e)"
                />
              </div>
              <span
                v-if="swipeToReply"
                data-kun-swipe-icon
                aria-hidden="true"
                class="bg-default/30 text-default-600 data-armed:bg-primary data-armed:text-primary-foreground pointer-events-none absolute top-1/2 right-3 flex size-8 items-center justify-center rounded-full transition-colors duration-kun-fast"
                :style="{ opacity: 0, transform: 'translateY(-50%) scale(0.4)' }"
              >
                <KunIcon name="lucide:reply" class="kun-chat-swipe-glyph" />
              </span>
              <span
                v-if="checksMounted && selectableSeqs(row.key).length"
                aria-hidden="true"
                :class="
                  cn(
                    'kun-chat-check border-default-400 bg-content1 text-primary-foreground pointer-events-none absolute left-2 flex size-6 items-center justify-center rounded-full border-2 sm:left-3',
                    row.groupEnd ? 'bottom-3' : 'bottom-1.5'
                  )
                "
              >
                <span class="kun-chat-check__fill bg-primary absolute -inset-0.5 flex items-center justify-center rounded-full">
                  <KunIcon name="lucide:check" class="text-base" />
                </span>
              </span>
              <span
                v-if="unreadSeq(row) !== null"
                :data-kun-read="unreadSeq(row)"
                aria-hidden="true"
                class="pointer-events-none absolute bottom-0 left-0 h-px w-px"
              />
            </div>
          </template>
        </section>

        <div v-if="loadingNewer" class="text-default-500 flex justify-center py-3">
          <KunIcon name="svg-spinners:90-ring-with-bg" class="text-xl" :aria-label="t('chat.loading')" />
        </div>
        <div ref="bottomSentinel" class="h-px shrink-0" aria-hidden="true" />
        <slot name="footer" />
      </div>
    </div>

    <!-- Rides up when the scroll-down button appears under it. Its place is the
         `transform`; the entrance uses the separate `scale` property. -->
    <Transition
      name="kun-chat-fab"
    >
      <button
        v-if="mentionCount > 0"
        type="button"
        class="bg-content1 text-default-600 hover:text-foreground kun-chat-fab absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full shadow-kun-md"
        :style="{ transform: showFab ? 'translateY(-3.5rem)' : 'none' }"
        :aria-label="t('chat.jumpToMention', { count: mentionCount })"
        @click="emit('jump-mention')"
      >
        <KunIcon name="lucide:at-sign" class="text-xl" />
        <span
          aria-hidden="true"
          class="bg-primary text-primary-foreground absolute -top-2.5 left-1/2 min-w-5 -translate-x-1/2 rounded-full px-1.5 text-center text-xs leading-5 font-medium tabular-nums"
        >
          <KunChatCounter :value="mentionCount > 999 ? '999+' : String(mentionCount)" />
        </span>
      </button>
    </Transition>

    <Transition name="kun-chat-fab">
      <button
        v-if="showFab"
        type="button"
        class="bg-content1 text-default-600 hover:text-foreground kun-chat-fab absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full shadow-kun-md"
        :aria-label="fabCount ? t('chat.scrollToBottomUnread', { count: fabCount }) : t('chat.scrollToBottom')"
        @click="onFab"
      >
        <KunIcon name="lucide:chevron-down" class="text-xl" />
        <Transition name="kun-chat-fab">
          <span
            v-if="fabCount"
            aria-hidden="true"
            class="bg-primary text-primary-foreground absolute -top-1.5 left-1/2 min-w-5 -translate-x-1/2 rounded-full px-1.5 text-center text-xs leading-5 font-medium tabular-nums"
          >
            <KunChatCounter :value="fabCount > 999 ? '999+' : String(fabCount)" />
          </span>
        </Transition>
      </button>
    </Transition>

    <!-- New messages from others, for screen readers. The visible list is
         not a live region: loading older history would read out every page. -->
    <div class="sr-only" role="log" aria-live="polite" aria-relevant="additions">
      <p v-for="a in announcements" :key="a.id">{{ a.text }}</p>
    </div>

    <KunChatMessageMenu
      :visible="!!menu"
      :position="menu?.position"
      :anchor="menu?.anchor"
      :actions="menu?.actions ?? []"
      :reactions="menu && menu.message.kind === 'message' ? reactionOptions : []"
      :current-reaction="currentReaction"
      :quick-reactions="quickReactions"
      :recent-reactions="recentReactions"
      :seen="seen"
      @select="onMenuSelect"
      @seen-click="menu && emit('seen-click', menu.message)"
      @react="(r) => menu && emit('react', menu.message, r)"
      @close="closeMenu"
    />

    <KunLightbox
      v-if="photos.length"
      v-model:is-open="lightboxOpen"
      :images="lightboxImages"
      :initial-index="lightboxIndex"
    />
  </div>
</template>

<style scoped>
/* Rows off screen skip layout and paint; `auto` remembers each row's real
   height once it has rendered, so scrolling back does not jump. */
.kun-chat-row {
  content-visibility: auto;
  contain-intrinsic-size: auto 64px;
  touch-action: pan-y pinch-zoom;
}
/* A long press is the menu, not a text selection or the iOS callout. */
@media (pointer: coarse) {
  .kun-chat-row {
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
}
/* Room for the avatar column and, in selection mode, for the row's shift. */
[data-group] .kun-chat-row:not([data-kun-own]) {
  --kun-chat-bubble-max: calc(100% - 5rem);
}
[data-group] .kun-chat-row:not([data-kun-own]) :deep(.kun-chat-bubble) {
  max-width: min(85%, 34rem, var(--kun-chat-bubble-max));
}
/* The shift is telegram-tt's: 2.5rem in 200 ms ease-out, others' messages
   only. The viewer's own already leave the left side free. */
[data-checks] .kun-chat-row > [data-kun-swipe] {
  transition: transform 200ms ease-out;
}
[data-selecting] .kun-chat-row:not([data-kun-own]) > [data-kun-swipe] {
  transform: translateX(2.5rem);
}
.kun-chat-check {
  transform: scale(0.4);
  opacity: 0;
  transition:
    transform 200ms ease-out,
    opacity 200ms ease-out;
}
[data-selecting] .kun-chat-check {
  transform: none;
  opacity: 1;
}
.kun-chat-check__fill {
  transform: scale(0);
  transition: transform 150ms ease-in;
}
[data-selected] .kun-chat-check__fill {
  transform: none;
  transition: transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
[data-checks] .kun-chat-row::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-color: oklch(var(--primary-500) / 0.12);
  opacity: 0;
  transition: opacity 200ms ease-out;
}
[data-selecting] .kun-chat-row[data-selected]::before {
  opacity: 1;
}

.kun-chat-swipe-glyph {
  transition: scale 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
[data-armed] > .kun-chat-swipe-glyph {
  scale: 1.2;
}

.kun-chat-fab {
  transition:
    transform 250ms cubic-bezier(0.23, 1, 0.32, 1),
    color 150ms;
}
/* tweb's `--btn-corner-transition`. */
.kun-chat-fab-enter-active {
  transition:
    transform 250ms cubic-bezier(0.23, 1, 0.32, 1),
    scale 240ms cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 150ms ease-out;
}
.kun-chat-fab-leave-active {
  transition:
    transform 250ms cubic-bezier(0.23, 1, 0.32, 1),
    scale 150ms ease-in,
    opacity 150ms ease-in;
}
.kun-chat-fab-enter-from,
.kun-chat-fab-leave-to {
  scale: 0.3;
  opacity: 0;
}

.kun-chat-row-flash {
  animation: kun-chat-flash 1.5s ease-out;
}
@keyframes kun-chat-flash {
  0%,
  20% {
    background-color: oklch(var(--primary-500) / 0.18);
  }
  100% {
    background-color: transparent;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-checks] .kun-chat-row > [data-kun-swipe],
  .kun-chat-check,
  .kun-chat-row .kun-chat-check__fill,
  [data-checks] .kun-chat-row::before,
  .kun-chat-swipe-glyph,
  .kun-chat-fab,
  .kun-chat-fab-enter-active,
  .kun-chat-fab-leave-active {
    transition: none;
  }
  .kun-chat-row-flash {
    animation-duration: 0.01s;
    outline: 2px solid oklch(var(--primary-500) / 0.5);
    outline-offset: -2px;
  }
}
</style>
