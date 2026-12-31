# ChatLayout (聊天外壳)

> 响应式聊天外壳:布局自身宽 48rem 以上对话列表与会话两栏并排,更窄时一次一栏,用 showConversation 切换;列表栏可设 resizable 拖动;纯 CSS 容器查询,SSR 不猜屏幕。

## 示例

### App.vue

```vue
<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type {
  KunChatFormattedText,
  KunChatMessage,
  KunChatMessageAction,
  KunChatReplyQuote,
  KunChatSeen,
  KunChatTypingEvent,
} from '@kungal/ui-vue'
import {
  DEMO_TZ,
  ME,
  demoMessage,
  demoReactionSet,
  demoReplyTo,
  demoUsers,
  makeDirectConversation,
  makeGroupConversation,
} from '~/utils/chatDemo'

// A whole chat screen: list and conversation side by side once the layout is
// 48rem wide, one at a time below that; `resizable` makes the list draggable. Sending goes through a pending state, the third message
// you send fails (retry it from the red button), and 雪之下小春 answers. Swipe a
// message left, or double-click beside it, to reply; choose 选择 in its menu to
// pick several; right-click a conversation or the send button.
const conversations = ref([
  { id: 'direct', kind: 'direct' as const, messages: makeDirectConversation(), lastReadSeq: 16, peerReadSeq: 14 },
  { id: 'group', kind: 'group' as const, messages: makeGroupConversation(), lastReadSeq: 210, peerReadSeq: 210 },
])
const openId = ref<string | null>('direct')
const sidebarSize = ref(320)
const open = computed(() => conversations.value.find((c) => c.id === openId.value) ?? null)
const peer = demoUsers[1]!

const draft = ref('')
const replyTo = ref<KunChatMessage | null>(null)
const quote = ref<KunChatReplyQuote | null>(null)
const editing = ref<KunChatMessage | null>(null)
const typing = ref<KunChatTypingEvent[]>([])
const selecting = ref(false)
const selected = ref<number[]>([])
const seen = ref<KunChatSeen | null>(null)
const recent = ref(['heart', 'party'])
const markedUnread = ref(false)
const list = ref<{ scrollToSeq: (seq: number) => boolean } | null>(null)

let sent = 0
const timers: ReturnType<typeof setTimeout>[] = []
onBeforeUnmount(() => timers.forEach(clearTimeout))
const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))

const now = () => new Date().toISOString()
const nextSeq = () => Math.max(...open.value!.messages.map((m) => m.seq)) + 1

const send = (body: KunChatFormattedText) => {
  const c = open.value
  if (!c) return
  sent += 1
  const pending = demoMessage(ME, now(), '', {
    ...body,
    seq: 0,
    status: 'sending',
    client_message_id: `local-${Date.now()}`,
    reply_to: replyTo.value ? demoReplyTo(replyTo.value) : null,
    reply_quote: quote.value,
  })
  c.messages.push(pending)
  const fail = sent === 3
  later(700, () => {
    const i = c.messages.findIndex((m) => m.client_message_id === pending.client_message_id)
    if (i < 0) return
    c.messages[i] = fail ? { ...pending, status: 'failed' } : { ...pending, seq: nextSeq(), status: undefined }
    if (fail || c.kind !== 'direct') return
    later(900, () => (typing.value = [{ user_id: peer.id, at: Date.now() }]))
    later(2600, () => {
      typing.value = []
      c.messages.push(demoMessage(peer.id, now(), '收到~ 我先去吃个饭,晚点细聊', { seq: nextSeq() }))
      later(1200, () => (c.peerReadSeq = nextSeq() - 1))
    })
  })
}

const retry = (message: KunChatMessage) => {
  const c = open.value!
  const i = c.messages.indexOf(message)
  if (i < 0) return
  c.messages[i] = { ...message, status: 'sending' }
  later(600, () => (c.messages[i] = { ...message, seq: nextSeq(), status: undefined }))
}

const edit = (body: KunChatFormattedText, target: KunChatMessage) => {
  const c = open.value!
  const i = c.messages.indexOf(target)
  if (i >= 0) c.messages[i] = { ...target, ...body, edited_at: now() }
}

const react = (message: KunChatMessage, reaction: string | null) => {
  const c = open.value!
  const i = c.messages.indexOf(message)
  if (i < 0) return
  const reactions = message.reactions
    .map((r) => (r.reacted ? { ...r, count: r.count - 1, reacted: false } : r))
    .filter((r) => r.count > 0)
  if (reaction) {
    recent.value = [reaction, ...recent.value.filter((k) => k !== reaction)]
    const hit = reactions.find((r) => r.reaction === reaction)
    if (hit) Object.assign(hit, { count: hit.count + 1, reacted: true })
    else reactions.push({ reaction, count: 1, reacted: true })
  }
  c.messages[i] = { ...message, reactions }
}

const onAction = (action: string, message: KunChatMessage, detail: { quote?: KunChatReplyQuote }) => {
  if (action === 'reply' || action === 'quote') {
    editing.value = null
    replyTo.value = message
    quote.value = detail.quote ?? null
  } else if (action === 'edit') {
    editing.value = message
  } else if (action === 'delete') {
    const c = open.value!
    c.messages = c.messages.filter((m) => m.seq !== message.seq)
  } else if (action === 'select') {
    selecting.value = true
    selected.value = [message.seq]
  } else if (action === 'pin' || action === 'unpin') {
    const c = open.value!
    const i = c.messages.indexOf(message)
    c.messages[i] = { ...message, pinned_at: action === 'pin' ? now() : null }
  }
}

const stopSelecting = () => {
  selecting.value = false
  selected.value = []
}
const onSelection = (action: string) => {
  const c = open.value!
  if (action === 'delete') c.messages = c.messages.filter((m) => !selected.value.includes(m.seq))
  stopSelecting()
}
const openConversation = (id: string | null) => {
  stopSelecting()
  openId.value = id
}

// Only the viewer's own messages in a group say who has read them.
const onMenuOpen = (message: KunChatMessage) => {
  if (open.value?.kind !== 'group' || message.sender_id !== ME) return
  seen.value = { count: 0, users: [], loading: true }
  later(400, () => {
    if (seen.value) seen.value = { count: 3, users: demoUsers.slice(1, 4) }
  })
}

const actions = (message: KunChatMessage, own: boolean): KunChatMessageAction[] => [
  'reply',
  'quote',
  'copy',
  ...(own && message.text ? (['edit'] as const) : []),
  message.pinned_at ? 'unpin' : 'pin',
  'forward',
  'select',
  'retry',
  own ? 'delete' : 'report',
]

const editLast = () => {
  const mine = [...(open.value?.messages ?? [])].reverse().find((m) => m.sender_id === ME && m.text)
  if (mine) editing.value = mine
}

const pinned = computed(() => open.value?.messages.filter((m) => m.pinned_at) ?? [])
const last = (c: (typeof conversations.value)[number]) => c.messages[c.messages.length - 1] ?? null
const unread = (c: (typeof conversations.value)[number]) =>
  c.messages.filter((m) => m.sender_id !== ME && m.seq > c.lastReadSeq && m.kind === 'message').length
</script>

<template>
  <div class="w-full border-default/20 h-[36rem] overflow-hidden rounded-kun-lg border">
    <KunChatLayout v-model:sidebar-size="sidebarSize" resizable :show-conversation="!!open">
      <template #sidebar>
        <div class="bg-content1 flex h-full flex-col gap-0.5 overflow-y-auto p-1.5">
          <KunChatConversationItem
            :user="peer"
            :last-message="last(conversations[0]!)"
            :last-message-sender="last(conversations[0]!)?.sender_id === ME ? '你' : null"
            :typing="typing"
            :unread-count="openId === 'direct' ? 0 : unread(conversations[0]!)"
            :selected="openId === 'direct'"
            :time-zone="DEMO_TZ"
            :trailing-actions="[{ key: 'archive', label: '归档', icon: 'lucide:archive' }]"
            @click="openConversation('direct')"
          />
          <KunChatConversationItem
            title="Galgame 汉化交流 · 校对组"
            kind="group"
            :avatar="demoUsers[3]!.avatar"
            :last-message="last(conversations[1]!)"
            :users="demoUsers"
            :current-user-id="ME"
            :unread-count="0"
            muted
            :selected="openId === 'group'"
            :time-zone="DEMO_TZ"
            :marked-unread="markedUnread"
            @click="((markedUnread = false), openConversation('group'))"
            @contextmenu="markedUnread = !markedUnread"
          />
        </div>
      </template>

      <template v-if="open">
        <KunChatHeader
          :user="open.kind === 'direct' ? peer : null"
          :title="open.kind === 'group' ? 'Galgame 汉化交流 · 校对组' : undefined"
          :avatar="open.kind === 'group' ? demoUsers[3]!.avatar : null"
          :kind="open.kind"
          :subtitle="open.kind === 'group' ? '4 位成员' : '最近在线'"
          :typing="open.kind === 'direct' ? typing : []"
          :users="demoUsers"
          @back="openConversation(null)"
        />
        <KunChatPinnedBar
          v-if="pinned.length"
          :messages="pinned"
          @jump="(seq) => list?.scrollToSeq(seq)"
        />
        <KunChatMessageList
          ref="list"
          :key="open.id"
          class="bg-default-100 min-h-0 flex-1"
          :messages="open.messages"
          :users="demoUsers"
          :current-user-id="ME"
          :kind="open.kind"
          :last-read-seq="open.lastReadSeq"
          :peer-read-seq="open.peerReadSeq"
          v-model:selected="selected"
          :selecting="selecting"
          :reaction-options="demoReactionSet"
          :quick-reactions="['heart', 'party', 'love', 'clap', 'sob', 'fire', 'salute']"
          :recent-reactions="recent"
          :sender-tags="{ '1004': { label: '组长', kind: 'owner' }, '1003': { label: '', kind: 'admin' } }"
          :seen="seen"
          :actions="actions"
          :time-zone="DEMO_TZ"
          @action="onAction"
          @react="react"
          @retry="retry"
          @menu-open="onMenuOpen"
          @menu-close="seen = null"
        />
        <KunChatSelectionBar
          :visible="selecting"
          :count="selected.length"
          @close="stopSelecting"
          @action="onSelection"
        >
          <KunChatComposer
            v-model="draft"
            v-model:reply-to="replyTo"
            v-model:quote="quote"
            v-model:editing="editing"
            :users="demoUsers"
            @send="send"
            @edit="edit"
            @edit-last="editLast"
          />
        </KunChatSelectionBar>
      </template>

      <template #empty>
        <div class="bg-default-100 text-foreground-muted flex h-full items-center justify-center text-sm">
          选择一个对话开始聊天
        </div>
      </template>
    </KunChatLayout>
  </div>
</template>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `resizable` | `boolean` | `false` | Let the reader drag the divider between the list and the conversation (or move it with the arrow keys), through KunSplitPane. |
| `showConversation` | `boolean` | `false` | Which pane a narrow layout shows: the conversation, or the list. From 48rem (768px, the `md` step) of the layout's OWN width up, both panes show — a chat beside an app's side rail decides by the room it has, not by the window. |
| `sidebarMaxSize` | `number` | `480` | Widest the list can be dragged, in px. Only with `resizable`. |
| `sidebarMinSize` | `number` | `280` | Narrowest the list can be dragged, in px. Only with `resizable`. |
| `sidebarSize` | `number` | `352` | Width of the list pane in px while `resizable`; persist it from `sidebar-resize-end`. |
| `sidebarWidth` | `string` | `"22rem"` | Width of the list pane in the two-pane layout, as CSS. Ignored when `resizable`, which sizes the list in px through `v-model:sidebar-size`. |

## Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `sidebar-resize-end` | `size: number` | A drag or a key press on the divider finished with this list width. |
| `update:sidebarSize` | `value: number` |  |

## Slots

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `#default` | `any` | The open conversation. |
| `#empty` | `any` | What the right pane shows with no conversation open, in the two-pane layout. |
| `#sidebar` | `any` | The conversation list. |

---
本页来源 · KunUI · https://ui.kungal.com/components/chatlayout
