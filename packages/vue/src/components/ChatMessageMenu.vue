<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue'
import { cn, kunVariantClasses, type KunUIColor } from '@kungal/ui-core'
import KunAvatar from './Avatar.vue'
import KunChatReactionGlyph from './ChatReactionGlyph.vue'
import KunChatReactionPicker from './ChatReactionPicker.vue'
import KunIcon from './Icon.vue'
import { useKunFloatingLayer } from '../composables/useKunFloatingLayer'
import { useKunLocale } from '../locale/useKunLocale'
import { resolveKunChatAction } from '../utils/chatActions'
import { kunChatUserMap, resolveKunChatUser } from '../utils/chat'
import { KUN_CHAT_EASE_X, prefersReducedMotion } from '../utils/chatMotion'
import type { KunChatMessageMenuItem, KunChatMessageMenuProps } from './types'

// The long-press / right-click menu of a message, in two pieces as Telegram
// has it: the reactions on a pill that floats above, the actions on a card
// below. It opens at a point, or around the message itself (`anchor`), which
// is then lifted over the dimmed page. Same keyboard model as KunContextMenu,
// plus ←/→ along the reactions.
defineOptions({ name: 'KunChatMessageMenu' })

const props = withDefaults(defineProps<KunChatMessageMenuProps>(), {
  position: () => ({ x: 0, y: 0 }),
  anchor: null,
  actions: () => ['reply', 'copy'],
  reactions: () => [],
  currentReaction: null,
  quickReactions: 7,
  recentReactions: () => [],
  seen: null,
})

const emit = defineEmits<{
  /** An action was chosen: a built-in key or one of your own items' keys. */
  select: [action: string]
  /** A reaction was chosen: its key, or null when the current one was chosen
   *  again. */
  react: [reaction: string | null]
  /** The "read by" row was chosen: list who has read the message. */
  'seen-click': []
  /** The menu closed, for any reason. */
  close: []
}>()

const { t } = useKunLocale()
const menuRef = ref<HTMLElement | null>(null)
const pillRef = ref<HTMLElement | null>(null)
const cardRef = ref<HTMLElement | null>(null)
const pickerRef = ref<HTMLElement | null>(null)
useKunFloatingLayer(menuRef)
const expanded = ref(false)
let lastFocused: HTMLElement | null = null

const items = computed<KunChatMessageMenuItem[]>(() =>
  props.actions.map((action) => resolveKunChatAction(action, t))
)
const quick = computed(() => {
  const wanted = props.quickReactions
  if (typeof wanted === 'number') return props.reactions.slice(0, wanted)
  return wanted.flatMap((key) => props.reactions.find((r) => r.key === key) ?? [])
})
const hasMore = computed(() => props.reactions.length > quick.value.length)
const open = computed(() => props.visible && (items.value.length > 0 || props.reactions.length > 0))

const readers = computed(() => {
  const users = props.seen?.users ?? []
  const byId = kunChatUserMap(users)
  return users.slice(0, 3).map((u) => resolveKunChatUser(byId, u.id, t))
})

const menuItems = () =>
  Array.from(menuRef.value?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? [])
const reactionButtons = () =>
  Array.from(menuRef.value?.querySelectorAll<HTMLElement>('[data-kun-quick]') ?? [])

const PAD = 8
const GAP = 8
// The card starts right of the pill's edge and ends short of the pill's tail.
const INDENT = 20
const place = ref({ left: 0, top: 0, gap: GAP, origin: 'top left', side: 'start', maxCard: 0 })
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max))

const viewport = () => {
  const v = window.visualViewport
  return v
    ? { left: v.offsetLeft, top: v.offsetTop, width: v.width, height: v.height }
    : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
}

const heights = () => {
  const pill = pillRef.value?.offsetHeight ?? 0
  const card = cardRef.value?.scrollHeight ?? 0
  return { pill, card, above: pill ? pill + GAP : 0 }
}

const placeAtPoint = () => {
  const el = menuRef.value!
  const view = viewport()
  const { pill, card, above } = heights()
  const maxCard = view.height - 2 * PAD - above
  const cardH = Math.min(card, maxCard)
  const x = props.position?.x ?? 0
  const y = props.position?.y ?? 0
  const indent = pill ? INDENT : 0
  const width = el.offsetWidth
  const cardW = cardRef.value?.offsetWidth ?? width
  const right = view.left + view.width - PAD
  const bottom = view.top + view.height - PAD
  const flipX = x - indent + width > right && x - indent - cardW > view.left + PAD
  const flipY = y + cardH > bottom
  const left = clamp(flipX ? x - indent - cardW : x - indent, view.left + PAD, right - width)
  const top = clamp(flipY ? y - cardH - above : y - above, view.top + PAD, bottom - above - cardH)
  place.value = {
    left,
    top,
    gap: GAP,
    side: 'start',
    maxCard,
    origin: `${clamp(x - left, 0, width)}px ${clamp(y - top, 0, above + cardH)}px`,
  }
}

let lifted: { source: HTMLElement; copy: HTMLElement } | null = null
const SCALE = 1.02

// A copy, because the message sits in the page's own stacking contexts and
// clipping scrollers, under anything drawn over the page.
const lift = (source: HTMLElement) => {
  const rect = source.getBoundingClientRect()
  const copy = source.cloneNode(true) as HTMLElement
  copy.removeAttribute('id')
  copy.inert = true
  Object.assign(copy.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    maxWidth: 'none',
    margin: '0',
    zIndex: 'var(--z-kun-popover, 9300)',
    pointerEvents: 'none',
  })
  copy.dataset.kunLifted = ''
  // Over the backdrop, under the menu: all three share one z-index.
  menuRef.value?.before(copy)
  source.style.visibility = 'hidden'
  lifted = { source, copy }
}
const settle = (transform: string, duration: number) => {
  const copy = lifted?.copy
  if (!copy) return undefined
  const from = getComputedStyle(copy).transform
  copy.style.transform = transform
  if (prefersReducedMotion() || typeof copy.animate !== 'function') return undefined
  return copy.animate([{ transform: from }, { transform: transform || 'none' }], {
    duration,
    easing: KUN_CHAT_EASE_X,
  })
}
const drop = () => {
  const current = lifted
  if (!current) return
  const done = () => {
    current.copy.remove()
    current.source.style.visibility = ''
  }
  const animation = settle('', 180)
  lifted = null
  if (animation) animation.finished.then(done, done)
  else done()
}

const placeAroundAnchor = () => {
  const el = menuRef.value!
  const source = props.anchor!
  if (!lifted) lift(source)
  const view = viewport()
  const rect = source.getBoundingClientRect()
  const { pill, card, above } = heights()
  const room = view.height - 2 * PAD
  const maxCard = room - above
  const cardH = Math.min(card, maxCard)
  // A message too tall for the rest to fit around it stays put, and the
  // actions cover its end.
  const fits = above + rect.height + GAP + cardH <= room
  const hole = fits ? rect.height : Math.max(0, room - above - cardH - GAP)
  const total = above + hole + GAP + cardH
  const top = fits
    ? clamp(rect.top - above, view.top + PAD, view.top + view.height - PAD - total)
    : view.top + PAD
  const own = rect.left + rect.width / 2 > view.left + view.width / 2
  const width = el.offsetWidth
  const left = clamp(
    own ? rect.right - width : rect.left,
    view.left + PAD,
    view.left + view.width - PAD - width
  )
  place.value = {
    left,
    top,
    gap: (pill ? GAP : 0) + hole + GAP,
    side: own ? 'end' : 'start',
    maxCard,
    origin: '',
  }
  settle(`translateY(${fits ? top + above - rect.top : 0}px) scale(${SCALE})`, 260)
}

const update = async () => {
  await nextTick()
  if (!menuRef.value) return
  if (props.anchor) placeAroundAnchor()
  else placeAtPoint()
}

const close = (returnFocus = false) => {
  emit('close')
  if (returnFocus) nextTick(() => lastFocused?.focus({ preventScroll: true }))
}

watch(
  () => [open.value, props.position?.x, props.position?.y, props.anchor],
  async () => {
    if (!open.value) {
      drop()
      return
    }
    expanded.value = false
    await update()
    if (typeof document === 'undefined' || !menuRef.value) return
    lastFocused = (document.activeElement as HTMLElement) ?? null
    // Opened with the pointer, the menu itself takes focus: the first action
    // would otherwise look chosen before anything is pointed at. And a phone's
    // keyboard stays up, rather than pulling the page from under the menu.
    if (props.anchor && lastFocused?.matches('input, textarea, [contenteditable]')) return
    const byKeyboard = !props.anchor && lastFocused?.matches(':focus-visible')
    const target = byKeyboard ? (menuItems()[0] ?? reactionButtons()[0]) : undefined
    ;(target ?? menuRef.value).focus({ preventScroll: true })
  },
  { immediate: true }
)
// `seen` can arrive, or an action change, while the menu is open.
watch(
  () => [items.value.length, quick.value.length, !!props.seen],
  () => {
    if (open.value) update()
  }
)

const picker = ref<{ focus: () => void } | null>(null)
const pickerStyle = ref<CSSProperties>({})
const surfaceStyle = ref<CSSProperties>({})
const PICKER_W = 344
const PICKER_H = 360

// The picker grows out of the pill: a surface of its final size starts scaled
// down onto the pill's box, and the grid fades in on top of it.
const expand = async () => {
  const pill = pillRef.value?.getBoundingClientRect()
  if (!pill) return
  const view = viewport()
  const sectioned = props.reactions.some((r) => r.category)
  const width = Math.min(PICKER_W, view.width - 2 * PAD)
  const rows = Math.ceil(props.reactions.length / 7)
  const height = Math.min(sectioned ? PICKER_H : rows * (width / 7) + 16, 400, view.height - 2 * PAD)
  const left = clamp(pill.left, view.left + PAD, view.left + view.width - PAD - width)
  const top = clamp(pill.top, view.top + PAD, view.top + view.height - PAD - height)
  pickerStyle.value = { left: `${left - place.value.left}px`, top: `${top - place.value.top}px`, width: `${width}px`, height: `${height}px` }
  surfaceStyle.value = {
    transformOrigin: '0 0',
    '--from': `translate(${pill.left - left}px, ${pill.top - top}px) scale(${pill.width / width}, ${pill.height / height})`,
  } as CSSProperties
  expanded.value = true
  await nextTick()
  // The expand button is gone once the picker replaces the pill, so focus has
  // to move into the picker or it drops to <body>.
  picker.value?.focus()
}

const inside = (target: EventTarget | null) => target instanceof Node && !!menuRef.value?.contains(target)
const onOutside = (event: Event) => {
  // Around a message the backdrop closes the menu, on the click: closing on
  // the press would let that press's click through to the page.
  if (open.value && !props.anchor && !inside(event.target)) close()
}
// The reader scrolling closes the menu; its own picker scrolling, or a
// message list correcting for a new message (it marks itself
// `data-kun-adjusting`; nothing moves on screen), does not.
const onScroll = (event: Event) => {
  const target = event.target
  if (!open.value || props.anchor) return
  if (target instanceof Element) {
    if (inside(target) || target.hasAttribute('data-kun-adjusting')) return
  }
  close()
}
const onResize = () => {
  if (!open.value) return
  if (props.anchor && !expanded.value) update()
  else if (!props.anchor) close()
}
const onGlobalKey = (event: KeyboardEvent) => {
  if (open.value && event.key === 'Escape') close(true)
}
onMounted(() => {
  window.addEventListener('pointerdown', onOutside, true)
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('resize', onResize)
  window.visualViewport?.addEventListener('resize', onResize)
  window.addEventListener('keydown', onGlobalKey)
})
onBeforeUnmount(() => {
  drop()
  window.removeEventListener('pointerdown', onOutside, true)
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', onResize)
  window.visualViewport?.removeEventListener('resize', onResize)
  window.removeEventListener('keydown', onGlobalKey)
})

const select = (item: KunChatMessageMenuItem) => {
  if (item.disabled) return
  emit('select', item.key)
  close(true)
}
const react = (key: string | null) => {
  emit('react', key)
  close(true)
}
const toggleReaction = (key: string) => react(props.currentReaction === key ? null : key)
const onSeen = () => {
  emit('seen-click')
  close(true)
}

const moveFocus = (list: HTMLElement[], delta: number) => {
  if (!list.length) return
  const i = list.indexOf(document.activeElement as HTMLElement)
  const next = i < 0 ? (delta > 0 ? 0 : list.length - 1) : (i + delta + list.length) % list.length
  list[next]?.focus({ preventScroll: true })
}

const onKeydown = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement
  const inRow = target.hasAttribute('data-kun-quick')
  const inPicker = !!pickerRef.value?.contains(target)
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp': {
      if (inPicker) return
      event.preventDefault()
      const list = menuItems()
      if (inRow) list[event.key === 'ArrowDown' ? 0 : list.length - 1]?.focus()
      else moveFocus(list, event.key === 'ArrowDown' ? 1 : -1)
      break
    }
    case 'Home':
    case 'End': {
      if (inPicker) return
      event.preventDefault()
      const list = inRow ? reactionButtons() : menuItems()
      list[event.key === 'Home' ? 0 : list.length - 1]?.focus({ preventScroll: true })
      break
    }
    case 'ArrowLeft':
    case 'ArrowRight':
      if (!inRow) return
      event.preventDefault()
      moveFocus(reactionButtons(), event.key === 'ArrowRight' ? 1 : -1)
      break
    case 'Escape':
      event.preventDefault()
      close(true)
      break
    case 'Tab': {
      if (inPicker) return
      // Tab moves between the reaction row and the actions; with only one of
      // them it leaves, and leaving closes the menu, as in KunContextMenu.
      event.preventDefault()
      const row = reactionButtons()[0]
      const first = menuItems()[0]
      if (row && first) (inRow ? first : row).focus({ preventScroll: true })
      else close(true)
      break
    }
  }
}

const focusTint: Record<KunUIColor, string> = {
  default: 'focus:bg-default/20',
  primary: 'focus:bg-primary/20',
  secondary: 'focus:bg-secondary/20',
  success: 'focus:bg-success/20',
  warning: 'focus:bg-warning/20',
  danger: 'focus:bg-danger/20',
  info: 'focus:bg-info/20',
}
const itemClass =
  'relative flex w-full cursor-pointer items-center gap-4 px-4 text-left text-sm outline-none [@media(pointer:coarse)]:text-base'
// `pointerenter`, not `mouseenter`: when the finger of a long press lifts, the
// browser's compatibility mouse events lit up whichever action was under it.
const hoverFocus = (event: PointerEvent) => {
  if (event.pointerType === 'mouse') {
    ;(event.currentTarget as HTMLElement).focus({ preventScroll: true })
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="kun-chat-menu-dim">
      <div
        v-if="open && anchor"
        data-kun-overlay
        class="z-kun-popover bg-black/45"
        :style="{ position: 'fixed', inset: 0, touchAction: 'none' }"
        @click="close()"
        @contextmenu.prevent
      />
    </Transition>
    <Transition name="kun-chat-menu">
      <div
        v-if="open"
        ref="menuRef"
        data-kun-overlay
        tabindex="-1"
        :aria-label="t('chatMenu.label')"
        :data-anchored="!!anchor || undefined"
        :class="cn('z-kun-popover flex flex-col outline-none', place.side === 'end' ? 'items-end' : 'items-start')"
        :style="{
          position: 'fixed',
          top: `${place.top}px`,
          left: `${place.left}px`,
          transformOrigin: place.origin || undefined,
          pointerEvents: 'none',
        }"
        @keydown="onKeydown"
        @contextmenu.prevent
      >
        <div
          v-if="reactions.length"
          ref="pillRef"
          :class="cn('kun-chat-menu__pill relative', expanded && 'kun-chat-menu__part--gone')"
          :style="{ pointerEvents: expanded ? 'none' : 'auto' }"
          :data-side="place.side"
        >
          <template v-if="!anchor">
            <span aria-hidden="true" class="bg-content1 dark:bg-content2 absolute right-4 -bottom-1 size-3.5 rounded-full" />
            <span aria-hidden="true" class="bg-content1 dark:bg-content2 absolute right-3 -bottom-3.5 size-1.5 rounded-full" />
          </template>
          <div
            class="bg-content1 dark:bg-content2 relative flex h-11 items-center gap-0.5 rounded-full px-1.5 shadow-kun-md"
            role="group"
            :aria-label="t('chat.reactions')"
          >
            <button
              v-for="(r, i) in quick"
              :key="r.key"
              type="button"
              data-kun-quick
              :tabindex="i === 0 ? 0 : -1"
              :aria-label="r.label"
              :aria-pressed="currentReaction === r.key"
              :title="r.label"
              :class="
                cn(
                  'kun-chat-menu__quick flex size-9 shrink-0 items-center justify-center rounded-full text-[1.625rem] leading-none outline-none focus-visible:bg-default/20',
                  currentReaction === r.key && 'bg-primary/20'
                )
              "
              :style="{ '--delay': `${(quick.length - i) * 20}ms` }"
              @click="toggleReaction(r.key)"
            >
              <KunChatReactionGlyph :option="r" playing image-class="size-7.5" emoji-class="leading-none" />
            </button>
            <button
              v-if="hasMore"
              type="button"
              data-kun-quick
              tabindex="-1"
              :aria-label="t('chatMenu.moreReactions')"
              class="bg-default/20 text-default-600 hover:text-foreground ml-1 flex size-7 shrink-0 items-center justify-center rounded-full transition-colors outline-none hover:bg-default/35 focus-visible:bg-default/35"
              @click="expand"
            >
              <KunIcon name="lucide:chevron-down" class="text-lg" />
            </button>
          </div>
        </div>

        <div aria-hidden="true" :style="{ height: `${reactions.length || anchor ? place.gap : 0}px`, flexShrink: 0 }" />

        <div
          v-if="items.length || seen"
          ref="cardRef"
          role="menu"
          aria-orientation="vertical"
          :class="
            cn(
              'kun-chat-menu__card bg-content1 dark:bg-content2 relative flex min-w-54 max-w-[calc(100vw-1rem)] flex-col overflow-x-hidden overflow-y-auto rounded-kun-md shadow-kun-md',
              seen ? 'pt-1' : 'py-1',
              expanded && 'kun-chat-menu__part--gone'
            )
          "
          :style="{
            pointerEvents: expanded ? 'none' : 'auto',
            marginInlineStart: reactions.length && !anchor ? `${INDENT}px` : undefined,
            maxHeight: place.maxCard ? `${place.maxCard}px` : undefined,
          }"
          :data-side="place.side"
        >
          <button
            v-for="item in items"
            :key="item.key"
            type="button"
            role="menuitem"
            tabindex="-1"
            :aria-disabled="item.disabled || undefined"
            :class="
              cn(
                itemClass,
                'min-h-8.5 shrink-0 font-medium transition-colors [@media(pointer:coarse)]:min-h-11',
                kunVariantClasses('light', item.color || 'default'),
                focusTint[item.color || 'default'],
                item.disabled && 'pointer-events-none opacity-50'
              )
            "
            @click="select(item)"
            @pointerenter="hoverFocus"
          >
            <KunIcon v-if="item.icon" :name="item.icon" class="shrink-0 text-lg" />
            <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
          </button>

          <template v-if="seen">
            <div role="separator" class="bg-default/15 mt-1 h-1.5 shrink-0" />
            <button
              type="button"
              role="menuitem"
              tabindex="-1"
              :disabled="seen.loading || !seen.count"
              :aria-busy="seen.loading || undefined"
              :aria-label="seen.loading ? t('chatMenu.seenLoading') : undefined"
              :class="cn(itemClass, focusTint.default, 'h-11 shrink-0 font-medium text-foreground disabled:cursor-default')"
              @click="onSeen"
              @pointerenter="hoverFocus"
            >
              <KunIcon name="lucide:check-check" class="shrink-0 text-lg" />
              <template v-if="seen.loading">
                <span class="bg-default/25 h-3 w-16 animate-pulse rounded-full" />
                <span class="ml-auto flex">
                  <span v-for="i in 3" :key="i" :class="cn('bg-default/25 size-5.5 animate-pulse rounded-full', i > 1 && '-ml-2')" />
                </span>
              </template>
              <template v-else>
                <span class="min-w-0 flex-1 truncate">
                  {{ seen.count ? t('chatMenu.seen', { count: seen.count }) : t('chatMenu.seenNone') }}
                </span>
                <span v-if="seen.count && readers.length" class="flex shrink-0" aria-hidden="true">
                  <KunAvatar
                    v-for="(user, i) in readers"
                    :key="user.id"
                    :user="user.avatarUser"
                    :is-navigation="false"
                    :class-name="cn('size-5.5', i > 0 && '-ml-2')"
                    image-class-name="size-5.5 ring-2 ring-content1 dark:ring-content2"
                  />
                </span>
              </template>
            </button>
          </template>
        </div>

        <div
          v-if="expanded"
          ref="pickerRef"
          class="kun-chat-menu__picker"
          :style="[{ position: 'absolute', pointerEvents: 'auto' }, pickerStyle]"
        >
          <div
            aria-hidden="true"
            class="kun-chat-menu__surface bg-content1 dark:bg-content2 rounded-kun-lg shadow-kun-md"
            :style="[{ position: 'absolute', inset: 0 }, surfaceStyle]"
          />
          <div class="kun-chat-menu__grid relative h-full overflow-y-auto rounded-kun-lg p-1">
            <KunChatReactionPicker
              ref="picker"
              :model-value="currentReaction"
              :options="reactions"
              :recent-reactions="recentReactions"
              :columns="7"
              :style="reactions.some((r) => r.category) ? { height: '100%' } : undefined"
              @select="react"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* telegram-tt's menu: from 0.85 in 150 ms at the pointer, away faster. */
.kun-chat-menu-enter-active {
  transition:
    transform 150ms cubic-bezier(0.2, 0, 0.2, 1),
    opacity 150ms cubic-bezier(0.2, 0, 0.2, 1);
}
.kun-chat-menu-leave-active {
  transition:
    transform 100ms ease-in,
    opacity 100ms ease-in;
}
.kun-chat-menu-enter-from,
.kun-chat-menu-leave-to {
  opacity: 0;
}
.kun-chat-menu-enter-from:not([data-anchored]) {
  transform: scale(0.85);
}
.kun-chat-menu-leave-to:not([data-anchored]) {
  transform: scale(0.92);
}
[data-anchored] .kun-chat-menu__pill,
[data-anchored] .kun-chat-menu__card {
  transition: transform 260ms cubic-bezier(0.23, 1, 0.32, 1);
}
[data-anchored] .kun-chat-menu__pill {
  transform-origin: left bottom;
}
[data-anchored] .kun-chat-menu__card {
  transform-origin: left top;
}
[data-anchored] .kun-chat-menu__pill[data-side='end'] {
  transform-origin: right bottom;
}
[data-anchored] .kun-chat-menu__card[data-side='end'] {
  transform-origin: right top;
}
.kun-chat-menu-enter-from[data-anchored] .kun-chat-menu__pill,
.kun-chat-menu-enter-from[data-anchored] .kun-chat-menu__card {
  transform: scale(0.6);
}

.kun-chat-menu__quick {
  animation: kun-chat-menu-pop 200ms cubic-bezier(0.34, 1.56, 0.64, 1) var(--delay) backwards;
  transition: transform 150ms ease-out;
}
.kun-chat-menu__quick:active {
  transform: scale(0.88);
}
@media (hover: hover) {
  .kun-chat-menu__quick:hover {
    transform: scale(1.18);
  }
}
@keyframes kun-chat-menu-pop {
  from {
    transform: scale(0.3);
    opacity: 0;
  }
}

.kun-chat-menu__part--gone {
  visibility: hidden;
  opacity: 0;
  transition:
    opacity 100ms ease-out,
    visibility 0s 100ms;
}
.kun-chat-menu__surface {
  animation: kun-chat-menu-grow 240ms cubic-bezier(0.23, 1, 0.32, 1) both;
}
.kun-chat-menu__grid {
  animation: kun-chat-menu-show 160ms ease-out 60ms both;
}
@keyframes kun-chat-menu-grow {
  from {
    transform: var(--from);
  }
}
@keyframes kun-chat-menu-show {
  from {
    opacity: 0;
  }
}

.kun-chat-menu-dim-enter-active {
  transition: opacity 200ms ease-out;
}
.kun-chat-menu-dim-leave-active {
  pointer-events: none;
  transition: opacity 180ms ease-in;
}
.kun-chat-menu-dim-enter-from,
.kun-chat-menu-dim-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .kun-chat-menu-enter-active,
  .kun-chat-menu-leave-active {
    transition: opacity 80ms linear;
  }
  .kun-chat-menu-enter-from.kun-chat-menu-enter-from,
  .kun-chat-menu-leave-to.kun-chat-menu-leave-to {
    transform: none;
  }
  .kun-chat-menu__pill.kun-chat-menu__pill,
  .kun-chat-menu__card.kun-chat-menu__card {
    transform: none;
    transition: none;
  }
  .kun-chat-menu__quick,
  .kun-chat-menu__surface,
  .kun-chat-menu__grid {
    animation: none;
  }
}
</style>
