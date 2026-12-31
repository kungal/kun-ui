<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onMounted, ref, shallowRef, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { size as floatingSize } from '@floating-ui/vue'
import {
  cn,
  collapseKunChatMentions,
  editKunChatInput,
  expandKunChatMentions,
  formatKunChatMarkdown,
  insertKunChatMention,
  kunChatMentionQuery,
  parseKunChatMarkdown,
  trackKunChatInput,
  KUN_CHAT_TYPING_INTERVAL,
  type KunChatFormattedText,
  type KunChatInput,
  type KunChatMessage,
  type KunChatReplyQuote,
  type KunChatUser,
} from '@kungal/ui-core'
import KunAvatar from './Avatar.vue'
import KunIcon from './Icon.vue'
import KunChatText from './ChatText.vue'
import { useKunLocale } from '../locale/useKunLocale'
import { isImeComposing, useImeComposition } from '../utils/imeComposition'
import { scrollItemIntoView } from '../utils/scrollItemIntoView'
import { isKunCoarsePointer } from '../composables/useKunSwipeDismiss'
import { useKunFloating } from '../composables/useKunFloating'
import { useKunFloatingLayer } from '../composables/useKunFloatingLayer'
import { useKunLongPress } from '../composables/useKunLongPress'
import { useKunUniqueId } from '../composables/useKunUniqueId'
import { kunChatMediaLabel, kunChatUserMap, resolveKunChatUser } from '../utils/chat'
import type { KunChatComposerProps } from './types'

// The message input. It is a plain textarea holding the composer shortcuts
// (**bold**, ||spoiler||, …): `send` carries them parsed into text + entities,
// and editing a sent message formats it back — the same pair of ui-core
// functions the Flutter port uses, so a draft round-trips across platforms.
// Only a mention shows as something else than it is written: `@name`, for
// `[@name](mention:42)` in the model (ui-core's mentions.ts).
defineOptions({ name: 'KunChatComposer' })

const props = withDefaults(defineProps<KunChatComposerProps>(), {
  placeholder: undefined,
  disabled: false,
  disabledText: '',
  enterToSend: 'auto',
  maxLength: 4096,
  attachments: () => [],
  accept: 'image/*',
  users: () => [],
  mentionItems: undefined,
  mentionLoading: false,
  maxRows: 8,
})

/** The input as typed, shortcuts included; a mention, which shows as `@name`,
 *  is `[@name](mention:42)` here. Keep a draft as `parseKunChatMarkdown(value)`
 *  and restore it with `formatKunChatMarkdown`. */
const model = defineModel<string>({ default: '' })
/** The message being replied to; the bar above the input shows it. Cleared
 *  on send and on cancel. */
const replyTo = defineModel<KunChatMessage | null>('replyTo', { default: null })
/** The quoted part of `replyTo`, from the message menu's `quote`. */
const quote = defineModel<KunChatReplyQuote | null>('quote', { default: null })
/** The message being edited. Setting it puts the message in the input (the
 *  draft is kept aside and comes back when editing ends); `edit` fires
 *  instead of `send`. */
const editing = defineModel<KunChatMessage | null>('editing', { default: null })

const emit = defineEmits<{
  /** Send a new message. The input is cleared and the reply consumed. */
  send: [message: KunChatFormattedText]
  /** Save an edit of `target`. Editing ends and the draft comes back. */
  edit: [message: KunChatFormattedText, target: KunChatMessage]
  /** Files were picked, pasted or dropped: upload them and list them in
   *  `attachments`. */
  attach: [files: File[]]
  /** The × of an attachment was clicked. */
  'remove-attachment': [key: string]
  /** A failed attachment (`error`) was clicked: upload it again. */
  'retry-attachment': [key: string]
  /** The user is typing: at most once per 5 s, never while editing. Send the
   *  typing notification. */
  typing: []
  /** ↑ in an empty input: start editing your last message, as Telegram
   *  Desktop does. */
  'edit-last': []
  /** What is typed after an `@` changed: put who matches in `mentionItems`,
   *  the senders on screen for an empty query. Null when no mention is being
   *  typed any more. Not debounced, and only while `mentionItems` is passed. */
  'mention-query': [query: string | null]
  /** The send button was right-clicked or long-pressed while there is
   *  something to send: offer other ways of sending it at the button's
   *  `event`, `anchor`. The message is not sent. */
  'send-menu': [event: MouseEvent, anchor: HTMLElement]
}>()

defineSlots<{
  /** Before the input, after the attach button, e.g. an emoji button. */
  prefix?: () => unknown
  /** After the input, before the send button. */
  suffix?: () => unknown
}>()

const { t } = useKunLocale()
const root = ref<HTMLElement | null>(null)
const textarea = ref<HTMLTextAreaElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

const input = shallowRef(collapseKunChatMentions(model.value))
// What `input` stands for. The model reads back late (see KunAutocomplete's
// filterOptions), so it cannot tell our own update from the site's.
let source = model.value
watch(model, (next) => {
  if (next === source) return
  source = next
  input.value = collapseKunChatMentions(next)
  nextTick(updateMention)
})
const setInput = (next: KunChatInput) => {
  input.value = next
  source = expandKunChatMentions(next).source
  model.value = source
}

const { composingText, onCompositionStart, onCompositionEnd, onInput } = useImeComposition(
  (text) => {
    if (text === input.value.text) return
    setInput(trackKunChatInput(input.value, text, textarea.value?.selectionEnd ?? text.length))
  }
)
const onText = (event: Event) => {
  if (event.type === 'compositionend') onCompositionEnd(event as CompositionEvent)
  else onInput(event)
  notifyTyping()
  updateMention()
}
// Taken away mid-composition, the textarea never fires its compositionend.
watch(
  () => props.disabled,
  () => (composingText.value = null)
)
const shown = computed(() =>
  composingText.value === null
    ? input.value
    : trackKunChatInput(
        input.value,
        composingText.value,
        textarea.value?.selectionEnd ?? composingText.value.length
      )
)

// A textarea cannot style part of its text, so a layer under it repeats the
// text, invisible, and tints the mentions.
const mentionMarks = computed(() => {
  const { text } = shown.value
  const { mentions } = expandKunChatMentions(shown.value)
  if (!mentions.length) return null
  const parts: { text: string; mention: boolean }[] = []
  let cursor = 0
  for (const m of mentions) {
    parts.push({ text: text.slice(cursor, m.offset), mention: false })
    cursor = m.offset + m.length
    parts.push({ text: text.slice(m.offset, cursor), mention: true })
  }
  parts.push({ text: text.slice(cursor), mention: false })
  return parts
})
const markLayer = ref<HTMLElement | null>(null)
const alignMarks = () => {
  const el = textarea.value
  const layer = markLayer.value
  if (!el || !layer) return
  // A scrollbar narrows the lines of the textarea alone; and WebKit's own
  // sheet gives an iOS textarea `line-break: after-white-space`.
  layer.style.right = `${el.offsetWidth - el.clientWidth}px`
  layer.style.lineBreak = getComputedStyle(el).lineBreak
  layer.scrollTop = el.scrollTop
}

const resize = () => {
  const el = textarea.value
  if (!el) return
  const style = getComputedStyle(el)
  const line = parseFloat(style.lineHeight) || 24
  const pad = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
  el.style.height = 'auto'
  const max = line * props.maxRows + pad
  el.style.height = `${Math.min(el.scrollHeight, max)}px`
  el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden'
  alignMarks()
}
watch(shown, () => nextTick(resize))
onMounted(() => requestAnimationFrame(resize))

// Counted on the parsed text, as the server counts it. The source is never
// shorter than the text, so short input skips the parse.
const COUNTER_FROM = 200
const length = computed(() =>
  model.value.length <= props.maxLength - COUNTER_FROM
    ? model.value.length
    : parseKunChatMarkdown(model.value.trim()).text.length
)
const remaining = computed(() => props.maxLength - length.value)
const showCounter = computed(() => remaining.value <= COUNTER_FROM)
// The input is described by the counter rather than the counter being a
// live region: a live region read out a bare number on every keystroke.
const counterId = useKunUniqueId('kun-chat-counter')

const canSend = computed(
  () =>
    !props.disabled &&
    remaining.value >= 0 &&
    (model.value.trim().length > 0 || (!editing.value && props.attachments.length > 0))
)

const users = computed(() => kunChatUserMap(props.users))
const bar = computed(() => {
  if (editing.value) {
    return { icon: 'lucide:pencil', title: t('chatComposer.editing'), message: editing.value }
  }
  if (replyTo.value) {
    const name = resolveKunChatUser(users.value, replyTo.value.sender_id, t).name
    return {
      icon: quote.value ? 'lucide:quote' : 'lucide:reply',
      title: quote.value ? t('chatComposer.quoteFrom', { name }) : t('chatComposer.replyTo', { name }),
      message: replyTo.value,
    }
  }
  return null
})

const cancelBar = () => {
  if (editing.value) {
    editing.value = null
  } else {
    replyTo.value = null
    quote.value = null
  }
  textarea.value?.focus()
}

// Entering edit mode stashes the draft; leaving it brings the draft back.
let stash: string | null = null
watch(editing, (next, prev) => {
  if (next && next !== prev) {
    if (stash === null) stash = model.value
    model.value = formatKunChatMarkdown(next.text, next.entities)
    nextTick(() => {
      const el = textarea.value
      if (!el) return
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
    })
  } else if (!next && stash !== null) {
    model.value = stash
    stash = null
  }
})
// The reply bar grabs the input, so the reply can be typed straight away.
watch(replyTo, (next) => next && nextTick(() => textarea.value?.focus()))

const submit = () => {
  if (!canSend.value) return
  const message = parseKunChatMarkdown(model.value.trim())
  if (editing.value) {
    const target = editing.value
    emit('edit', message, target)
    editing.value = null
  } else {
    emit('send', message)
    model.value = ''
    replyTo.value = null
    quote.value = null
  }
  nextTick(() => textarea.value?.focus())
}

const sendButton = ref<HTMLButtonElement | null>(null)
const instance = getCurrentInstance()
const sendPress = useKunLongPress({
  enabled: () => canSend.value && !editing.value && !!instance?.vnode.props?.onSendMenu,
  onMenu: (event) => sendButton.value && emit('send-menu', event, sendButton.value),
})

const sendsOnEnter = () =>
  props.enterToSend === 'auto' ? !isKunCoarsePointer() : props.enterToSend

// The mention being typed. Escape puts its `@` in `dismissed`, and no more is
// offered for that one (text-expander-element's lookBackIndex).
const typed = ref<{ start: number; query: string } | null>(null)
let dismissed: number | null = null
const activeId = ref<string | null>(null)

const candidates = computed(() => {
  const byId = new Map<string, KunChatUser>()
  for (const u of props.mentionItems ?? []) if (u.name && !u.deleted && !byId.has(u.id)) byId.set(u.id, u)
  return [...byId.values()]
})
const activeIndex = computed(() =>
  Math.max(0, candidates.value.findIndex((u) => u.id === activeId.value))
)
const mentionOpen = computed(
  () => !!typed.value && !props.disabled && (candidates.value.length > 0 || props.mentionLoading)
)

const setTyped = (next: { start: number; query: string } | null) => {
  const prev = typed.value
  if (next?.start === prev?.start && next?.query === prev?.query) return
  typed.value = next
  activeId.value = null
  if (next?.query !== prev?.query) emit('mention-query', next ? next.query : null)
}
const updateMention = () => {
  const el = textarea.value
  // Half-composed pinyin names nobody. But a touch keyboard composes plain
  // Latin words too, so waiting there would leave `@kun` without completion.
  if (composingText.value !== null && !isKunCoarsePointer()) return
  const found =
    props.mentionItems && el && document.activeElement === el && el.selectionStart === el.selectionEnd
      ? kunChatMentionQuery(shown.value, el.selectionStart)
      : null
  if (found?.start !== dismissed) dismissed = null
  setTyped(dismissed === null ? found : null)
}
// The caret moves without an input event: arrows, a click, a touch handle.
useEventListener(
  () => (props.mentionItems && typeof document !== 'undefined' ? document : null),
  'selectionchange',
  updateMention
)
watch(
  () => props.disabled || !props.mentionItems,
  (off) => off && setTyped(null)
)

const placeCaret = (at: number) =>
  nextTick(() => {
    textarea.value?.focus()
    textarea.value?.setSelectionRange(at, at)
  })

const pickMention = (user: KunChatUser) => {
  const el = textarea.value
  if (!typed.value || !el) return
  // Up to the caret, not the query's length: a word still being composed is
  // not in the query.
  const { caret, ...next } = insertKunChatMention(
    shown.value,
    typed.value.start,
    el.selectionEnd,
    user
  )
  composingText.value = null
  setInput(next)
  setTyped(null)
  placeCaret(caret)
}

const mentionPanel = ref<HTMLElement | null>(null)
const mentionList = ref<HTMLElement | null>(null)
const mentionListId = useKunUniqueId('kun-chat-mentions')
useKunFloatingLayer(mentionPanel, { trigger: root })
const { floatingStyles, transformOrigin } = useKunFloating(root, mentionPanel, {
  placement: 'top-start',
  open: mentionOpen,
  offset: { mainAxis: 4, crossAxis: 8 },
  middleware: [
    floatingSize({
      padding: 8,
      apply({ rects, elements, availableHeight }) {
        Object.assign(elements.floating.style, {
          width: `${Math.min(320, rects.reference.width - 16)}px`,
          maxHeight: `${Math.max(0, Math.min(264, availableHeight))}px`,
        })
      },
    }),
  ],
})

const onMentionKey = (event: KeyboardEvent) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return false
  const list = candidates.value
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp': {
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = (activeIndex.value + step + list.length) % list.length
      activeId.value = list[next]?.id ?? null
      nextTick(() =>
        scrollItemIntoView(
          mentionList.value,
          mentionList.value?.querySelector('[aria-selected="true"]')
        )
      )
      break
    }
    // Swallowed while there is only the spinner, too: it would have sent the
    // half-typed name.
    case 'Enter':
    case 'Tab':
      if (list[activeIndex.value]) pickMention(list[activeIndex.value]!)
      break
    case 'Escape':
      dismissed = typed.value?.start ?? null
      setTyped(null)
      break
    default:
      return false
  }
  event.preventDefault()
  return true
}

const onKeydown = (event: KeyboardEvent) => {
  if (isImeComposing(event)) return
  if (mentionOpen.value && onMentionKey(event)) return
  if (event.key === 'Enter') {
    const send = sendsOnEnter() ? !event.shiftKey : event.ctrlKey || event.metaKey
    if (send) {
      event.preventDefault()
      submit()
    }
  } else if (event.key === 'Escape' && bar.value) {
    event.preventDefault()
    cancelBar()
  } else if (event.key === 'ArrowUp' && !input.value.text && !editing.value) {
    event.preventDefault()
    emit('edit-last')
  }
}

let lastTyping = 0
const notifyTyping = () => {
  if (editing.value) return
  const now = Date.now()
  if (input.value.text && now - lastTyping >= KUN_CHAT_TYPING_INTERVAL) {
    lastTyping = now
    emit('typing')
  }
}

const attach = (files: FileList | File[] | null | undefined) => {
  const list = Array.from(files ?? [])
  if (list.length) emit('attach', list)
}
const onPaste = (event: ClipboardEvent) => {
  const files = event.clipboardData?.files
  if (files?.length) {
    event.preventDefault()
    attach(files)
  }
}
const onPick = () => {
  attach(fileInput.value?.files)
  if (fileInput.value) fileInput.value.value = ''
}

const dragging = ref(false)
let dragDepth = 0
const hasFiles = (event: DragEvent) => !!event.dataTransfer?.types.includes('Files')
const onDragEnter = (event: DragEvent) => {
  if (!hasFiles(event) || props.disabled) return
  event.preventDefault()
  dragDepth++
  dragging.value = true
}
const onDragOver = (event: DragEvent) => {
  if (hasFiles(event) && !props.disabled) event.preventDefault()
}
const onDragLeave = () => {
  dragDepth = Math.max(0, dragDepth - 1)
  if (!dragDepth) dragging.value = false
}
const onDrop = (event: DragEvent) => {
  if (!hasFiles(event)) return
  event.preventDefault()
  dragDepth = 0
  dragging.value = false
  attach(event.dataTransfer?.files)
}

defineExpose({
  focus: () => textarea.value?.focus(),
  /** Insert text at the caret, e.g. an emoji from a picker. */
  insertText: (text: string) => {
    const el = textarea.value
    const start = el?.selectionStart ?? input.value.text.length
    const end = el?.selectionEnd ?? input.value.text.length
    setInput(editKunChatInput(input.value, start, end, text))
    placeCaret(start + text.length)
  },
})
</script>

<template>
  <div
    ref="root"
    class="kun-chat-composer bg-content1 border-default/20 relative border-t px-2 py-2"
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <Transition name="kun-chat-composer-bar">
      <div v-if="bar" class="kun-chat-composer__bar">
        <div :style="{ minHeight: 0, overflow: 'hidden' }">
          <div :key="editing ? 'edit' : 'reply'" class="kun-chat-composer__bar-content flex items-center gap-2 px-1 pb-2">
            <KunIcon :name="bar.icon" class="text-primary shrink-0 text-xl" />
            <div class="border-primary min-w-0 flex-1 border-l-2 pl-2">
              <div class="text-primary-text truncate text-sm font-semibold">{{ bar.title }}</div>
              <div class="text-default-600 truncate text-sm [:where(&)_*]:text-inherit">
                <KunIcon v-if="bar.message.poll" name="lucide:chart-column" class="mr-1 text-xs" />
                <KunChatText
                  v-if="quote && !editing ? quote.text : bar.message.text"
                  :text="quote && !editing ? quote.text : bar.message.text"
                  :entities="quote && !editing ? quote.entities : bar.message.entities"
                  preview
                />
                <span v-else>{{ kunChatMediaLabel(bar.message.media, t) }}</span>
              </div>
            </div>
            <button
              type="button"
              class="text-default-500 hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-default/20"
              :aria-label="editing ? t('chatComposer.cancelEdit') : t('chatComposer.cancelReply')"
              @click="cancelBar"
            >
              <KunIcon name="lucide:x" />
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <div v-if="attachments.length" class="flex gap-2 overflow-x-auto px-1 pb-2">
      <div
        v-for="a in attachments"
        :key="a.key"
        class="bg-default/20 relative size-16 shrink-0 overflow-hidden rounded-kun-md"
      >
        <img v-if="a.url" :src="a.url" :alt="a.name ?? ''" class="size-full object-cover" />
        <span
          v-if="a.progress !== undefined && a.progress < 1 && !a.error"
          class="absolute inset-x-1 bottom-1 h-1 overflow-hidden rounded-full bg-black/30"
        >
          <span class="bg-primary block h-full origin-left" :style="{ transform: `scaleX(${a.progress})` }" />
        </span>
        <button
          v-if="a.error"
          type="button"
          class="absolute inset-0 flex items-center justify-center bg-black/45 text-white"
          :aria-label="t('chatComposer.retryAttachment')"
          :title="t('chatComposer.retryAttachment')"
          @click="emit('retry-attachment', a.key)"
        >
          <KunIcon name="lucide:rotate-cw" class="text-xl" />
        </button>
        <button
          type="button"
          class="absolute top-0.5 right-0.5 flex size-5 items-center justify-center rounded-full bg-black/55 text-white"
          :aria-label="t('chatComposer.removeAttachment')"
          @click="emit('remove-attachment', a.key)"
        >
          <KunIcon name="lucide:x" class="text-xs" />
        </button>
      </div>
    </div>

    <div v-if="disabled" class="text-foreground-muted px-3 py-2.5 text-center text-sm">
      {{ disabledText }}
    </div>
    <div v-else class="flex items-end gap-1">
      <button
        v-if="!editing"
        type="button"
        class="text-default-500 hover:text-foreground flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-default/20"
        :aria-label="t('chatComposer.attach')"
        @click="fileInput?.click()"
      >
        <KunIcon name="lucide:paperclip" class="text-xl" />
      </button>
      <input
        ref="fileInput"
        type="file"
        :style="{ display: 'none' }"
        multiple
        :accept="accept"
        tabindex="-1"
        aria-hidden="true"
        @change="onPick"
      />
      <slot name="prefix" />
      <div class="relative min-w-0 flex-1">
        <!-- The padding and type classes are the textarea's own, or the marks
             drift off the names. -->
        <div
          v-if="mentionMarks"
          ref="markLayer"
          aria-hidden="true"
          class="px-3 py-2 text-base leading-6"
          :style="{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            color: 'transparent',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'break-word',
            pointerEvents: 'none',
            userSelect: 'none',
          }"
        >
          <span v-for="(part, i) in mentionMarks" :key="i" :class="part.mention && 'bg-primary/20 rounded-kun-sm'">{{ part.text }}</span>
          <br />
        </div>
        <textarea
          ref="textarea"
          :value="composingText ?? input.text"
          rows="1"
          :placeholder="placeholder ?? t('chatComposer.placeholder')"
          :aria-label="placeholder ?? t('chatComposer.placeholder')"
          :aria-describedby="showCounter ? counterId : undefined"
          :aria-autocomplete="mentionItems ? 'list' : undefined"
          :aria-haspopup="mentionItems ? 'listbox' : undefined"
          :aria-controls="mentionOpen ? mentionListId : undefined"
          :aria-activedescendant="
            mentionOpen && candidates.length ? `${mentionListId}-${activeIndex}` : undefined
          "
          class="bg-default/10 placeholder:text-foreground-muted focus:bg-default/15 relative block w-full resize-none rounded-kun-lg px-3 py-2 text-base leading-6 outline-none transition-colors"
          :style="{ overflowY: 'hidden' }"
          @keydown="onKeydown"
          @compositionstart="onCompositionStart"
          @compositionend="onText"
          @input="onText"
          @scroll.passive="alignMarks"
          @blur="setTyped(null)"
          @paste="onPaste"
        />
      </div>
      <slot name="suffix" />
      <span
        v-if="showCounter"
        :class="cn('shrink-0 self-center px-1 text-xs tabular-nums', remaining < 0 ? 'text-danger' : 'text-foreground-muted')"
      >
        <span aria-hidden="true">{{ remaining }}</span>
        <span :id="counterId" class="sr-only">
          {{
            remaining < 0
              ? t('chatComposer.overLimit', { count: -remaining })
              : t('chatComposer.remaining', { count: remaining })
          }}
        </span>
      </span>
      <button
        ref="sendButton"
        type="button"
        :disabled="!canSend"
        :data-ready="canSend || undefined"
        :class="
          cn(
            'kun-chat-composer__send relative flex size-10 shrink-0 items-center justify-center rounded-full',
            canSend ? 'text-primary-foreground' : 'text-default-400 cursor-default'
          )
        "
        :aria-label="editing ? t('chatComposer.save') : t('chatComposer.send')"
        @click="submit"
        @pointerdown="sendPress.pointerdown"
        @pointermove="sendPress.pointermove"
        @pointerup="sendPress.pointerup"
        @pointercancel="sendPress.pointercancel"
        @contextmenu="sendPress.contextmenu"
      >
        <span aria-hidden="true" class="kun-chat-composer__send-fill bg-primary absolute inset-0.5 rounded-full" />
        <Transition name="kun-chat-composer-icon">
          <KunIcon
            :key="editing ? 'save' : 'send'"
            :name="editing ? 'lucide:check' : 'lucide:send-horizontal'"
            class="absolute text-xl"
          />
        </Transition>
      </button>
    </div>

    <div
      v-if="dragging"
      class="border-primary bg-content1/95 text-primary-text pointer-events-none absolute inset-1 flex items-center justify-center rounded-kun-lg border-2 border-dashed text-sm font-medium"
    >
      {{ t('chatComposer.dropHint') }}
    </div>

    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-kun-base ease-kun-out"
        enter-from-class="opacity-0 scale-95"
        leave-active-class="transition duration-kun-exit ease-kun-in"
        leave-to-class="opacity-0 scale-95"
      >
        <!-- Focus stays in the input, where the keys are handled. -->
        <div
          v-if="mentionOpen"
          ref="mentionPanel"
          data-kun-overlay
          class="bg-content1 z-kun-popover flex flex-col overflow-hidden rounded-kun-lg p-1 shadow-kun-md"
          :style="[floatingStyles, { transformOrigin }]"
          @mousedown.prevent
        >
          <ul
            :id="mentionListId"
            ref="mentionList"
            role="listbox"
            :aria-label="t('chatComposer.mentions')"
            :aria-busy="mentionLoading || undefined"
            class="scrollbar-hide min-h-0 flex-1 overflow-x-hidden overflow-y-auto rounded-kun-sm text-sm"
          >
            <li
              v-for="(user, i) in candidates"
              :id="`${mentionListId}-${i}`"
              :key="user.id"
              role="option"
              :aria-selected="i === activeIndex"
              :class="
                cn(
                  'text-foreground flex cursor-pointer items-center gap-2 rounded-kun-md px-2 py-1.5 select-none',
                  i === activeIndex && 'bg-default-100'
                )
              "
              @mousemove="activeId = user.id"
              @click="pickMention(user)"
            >
              <KunAvatar
                :user="{ id: 0, name: user.name, avatar: user.avatar }"
                :is-navigation="false"
              />
              <span class="min-w-0 flex-1 truncate">{{ user.name }}</span>
            </li>
          </ul>
          <div v-if="mentionLoading" class="text-default-500 flex shrink-0 justify-center py-2">
            <KunIcon name="svg-spinners:90-ring-with-bg" class="text-xl" :aria-label="t('chat.loading')" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.kun-chat-composer__bar {
  display: grid;
  grid-template-rows: 1fr;
}
.kun-chat-composer__bar-content {
  animation: kun-chat-composer-rise 200ms ease-out;
}
.kun-chat-composer-bar-enter-active,
.kun-chat-composer-bar-leave-active {
  transition:
    grid-template-rows 200ms cubic-bezier(0.23, 1, 0.32, 1),
    opacity 200ms ease-out;
}
.kun-chat-composer-bar-enter-from,
.kun-chat-composer-bar-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
}
@keyframes kun-chat-composer-rise {
  from {
    transform: translateY(0.75rem);
    opacity: 0;
  }
}

.kun-chat-composer__send {
  transition: transform 150ms ease-out;
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}
.kun-chat-composer__send:not(:disabled):active {
  transform: scale(0.88);
}
.kun-chat-composer__send-fill {
  transform: scale(0.4);
  opacity: 0;
  transition:
    transform 150ms ease-in,
    opacity 150ms ease-in;
}
.kun-chat-composer__send[data-ready] .kun-chat-composer__send-fill {
  transform: none;
  opacity: 1;
  transition:
    transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 120ms ease-out;
}
.kun-chat-composer-icon-enter-active,
.kun-chat-composer-icon-leave-active {
  transition:
    transform 200ms ease-out,
    opacity 200ms ease-out;
}
.kun-chat-composer-icon-enter-from {
  transform: scale(0.4) rotate(-45deg);
  opacity: 0;
}
.kun-chat-composer-icon-leave-to {
  transform: scale(0.4) rotate(45deg);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .kun-chat-composer__bar-content {
    animation: none;
  }
  .kun-chat-composer-bar-enter-active,
  .kun-chat-composer-bar-leave-active,
  .kun-chat-composer__send,
  .kun-chat-composer__send .kun-chat-composer__send-fill,
  .kun-chat-composer__send[data-ready] .kun-chat-composer__send-fill,
  .kun-chat-composer-icon-enter-active,
  .kun-chat-composer-icon-leave-active {
    transition: none;
  }
}
</style>
