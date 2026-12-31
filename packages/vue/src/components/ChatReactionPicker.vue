<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import {
  cn,
  layoutKunChatReactions,
  searchKunChatReactions,
  type KunChatReactionCell,
  type KunChatReactionSection,
} from '@kungal/ui-core'
import KunIcon from './Icon.vue'
import KunChatReactionGlyph from './ChatReactionGlyph.vue'
import { useKunLocale } from '../locale/useKunLocale'
import { isKunCoarsePointer } from '../composables/useKunSwipeDismiss'
import { prefersReducedMotion } from '../utils/chatMotion'
import type { KunChatReactionPickerProps } from './types'

// The reaction vocabulary as a grid. One reaction per person: choosing another
// replaces the current one, choosing the current one removes it. Animated
// images where the vocabulary has them, native emoji otherwise.
//
// With categories the vocabulary is the full emoji set, some 640 animated
// images of about 100 KB: only the rows near the viewport are in the DOM. What
// is in view loops, once scrolling rests, so that flinging through the grid
// fetches the 3 KB stills of what flies past and nothing more.
defineOptions({ name: 'KunChatReactionPicker' })

const props = withDefaults(defineProps<KunChatReactionPickerProps>(), {
  recentReactions: () => [],
  columns: 8,
  ariaLabel: undefined,
})

/** The viewer's current reaction key, or null. */
const model = defineModel<string | null>({ default: null })

const emit = defineEmits<{
  /** A reaction was chosen: its key, or null when the current one was
   *  chosen again (removing it). `v-model` has already been updated. */
  select: [reaction: string | null]
}>()

const { t } = useKunLocale()
const root = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const tabStrip = ref<HTMLElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const active = ref(0)
const playing = ref<string | null>(null)
const query = ref('')

const label = computed(() => props.ariaLabel ?? t('chat.reactions'))
const sectioned = computed(() => props.options.some((o) => o.category))
const searching = computed(() => sectioned.value && !!query.value.trim())

const whole = computed(() =>
  layoutKunChatReactions(props.options, {
    columns: props.columns,
    recent: sectioned.value ? props.recentReactions : [],
  })
)
const layout = computed(() =>
  searching.value
    ? layoutKunChatReactions(
        searchKunChatReactions(props.options, query.value).map((o) => ({ ...o, category: undefined })),
        { columns: props.columns }
      )
    : whole.value
)

const sectionLabel = (section: KunChatReactionSection) =>
  section.type === 'recent'
    ? t('chatReactions.recent')
    : section.type === 'other'
      ? t('chatReactions.other')
      : section.category

const OVERSCAN = 80
const scrollTop = ref(0)
const viewHeight = ref(352)
const rows = computed(() =>
  layout.value.rows.filter(
    (r) =>
      r.top + r.height > scrollTop.value - OVERSCAN && r.top < scrollTop.value + viewHeight.value + OVERSCAN
  )
)
const currentSection = computed(() => {
  const at = scrollTop.value + 16
  let found = 0
  layout.value.sections.forEach((s, i) => s.top <= at && (found = i))
  return found
})

const REST = 120
const looping = ref<ReadonlySet<string>>(new Set())
const still = () =>
  prefersReducedMotion() ||
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
let restTimer: ReturnType<typeof setTimeout> | undefined
const cellsWithin = (margin: number) =>
  rows.value.flatMap((r) =>
    r.type === 'cells' &&
    r.top + r.height > scrollTop.value - margin &&
    r.top < scrollTop.value + viewHeight.value + margin
      ? r.cells.map((c) => c.id)
      : []
  )
const loopWhatRests = () => {
  clearTimeout(restTimer)
  restTimer = setTimeout(() => {
    if (still()) return
    const near = new Set(cellsWithin(OVERSCAN))
    looping.value = new Set([...[...looping.value].filter((id) => near.has(id)), ...cellsWithin(0)])
  }, REST)
}
watch([rows, viewHeight], loopWhatRests)
onMounted(loopWhatRests)
onBeforeUnmount(() => clearTimeout(restTimer))
const plays = (id: string) =>
  playing.value === id || (sectioned.value ? looping.value.has(id) : looping.value.size > 0)

let frame = 0
const onScroll = () => {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    scrollTop.value = scroller.value?.scrollTop ?? 0
  })
}
useResizeObserver(scroller, ([entry]) => {
  if (entry?.contentRect.height) viewHeight.value = entry.contentRect.height
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
watch(searching, () => {
  active.value = 0
  scrollTop.value = 0
  if (scroller.value) scroller.value.scrollTop = 0
})
watch(currentSection, async (index) => {
  await nextTick()
  const strip = tabStrip.value
  const tab = strip?.children[index] as HTMLElement | undefined
  if (!strip || !tab) return
  const left = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2
  strip.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
})

const goToSection = async (index: number) => {
  query.value = ''
  await nextTick()
  const el = scroller.value
  const top = layout.value.sections[index]?.top
  if (!el || top === undefined) return
  // From far away the smooth scroll would mount, and fetch, every row on the
  // way: start it one screen short.
  if (Math.abs(top - el.scrollTop) > el.clientHeight * 2) {
    el.scrollTop = top > el.scrollTop ? top - el.clientHeight : top + el.clientHeight
  }
  el.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

const choose = (key: string) => {
  const next = model.value === key ? null : key
  model.value = next
  emit('select', next)
}

const focusAt = async (index: number) => {
  const cells = layout.value.cells
  if (!cells.length) return
  active.value = (index + cells.length) % cells.length
  const el = scroller.value
  const row = layout.value.rows.find(
    (r) => r.type === 'cells' && r.cells.some((c) => c.index === active.value)
  )
  if (sectioned.value && el && row) {
    if (row.top < el.scrollTop) el.scrollTop = row.top
    else if (row.top + row.height > el.scrollTop + el.clientHeight) {
      el.scrollTop = row.top + row.height - el.clientHeight
    }
    scrollTop.value = el.scrollTop
  }
  await nextTick()
  root.value
    ?.querySelector<HTMLElement>(`[data-kun-cell="${active.value}"]`)
    ?.focus({ preventScroll: true })
}

// ↑/↓ keep the column across rows of different sections; past a short last
// row they land on its end.
const verticalStep = (index: number, delta: 1 | -1) => {
  const grid = layout.value.rows.flatMap((r) => (r.type === 'cells' ? [r.cells] : []))
  const at = grid.findIndex((cells) => cells.some((c) => c.index === index))
  const column = index - (grid[at]?.[0]?.index ?? 0)
  const next = grid[(at + delta + grid.length) % grid.length]
  return next?.[Math.min(column, next.length - 1)]?.index ?? index
}

const onKeydown = (event: KeyboardEvent, index: number) => {
  let next: number
  switch (event.key) {
    case 'ArrowRight':
      next = index + 1
      break
    case 'ArrowLeft':
      next = index - 1
      break
    case 'ArrowDown':
      next = verticalStep(index, 1)
      break
    case 'ArrowUp':
      next = verticalStep(index, -1)
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = layout.value.cells.length - 1
      break
    default:
      return
  }
  event.preventDefault()
  focusAt(next)
}
const onSearchKeydown = (event: KeyboardEvent) => {
  if (event.isComposing) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    focusAt(0)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const first = layout.value.cells[0]
    if (searching.value && first) choose(first.option.key)
  } else if (event.key === 'Escape' && query.value) {
    event.preventDefault()
    event.stopPropagation()
    query.value = ''
  }
}

const cellClass = (cell: KunChatReactionCell) =>
  cn(
    'flex items-center justify-center rounded-kun-md text-2xl leading-none transition-transform hover:scale-110 active:scale-90 focus-visible:outline-2 focus-visible:outline-primary',
    sectioned.value ? 'h-full' : 'aspect-square',
    model.value === cell.option.key ? 'bg-primary/20' : 'hover:bg-default/20'
  )
const columnStyle = computed(() => ({ gridTemplateColumns: `repeat(${props.columns}, minmax(0, 1fr))` }))

const focus = () => {
  if (!sectioned.value) return focusAt(active.value)
  // On a phone a focused field raises the keyboard over the very grid it opens.
  if (isKunCoarsePointer()) scroller.value?.focus({ preventScroll: true })
  else searchInput.value?.focus({ preventScroll: true })
}
defineExpose({ focus })
</script>

<template>
  <div
    v-if="sectioned"
    ref="root"
    role="group"
    :aria-label="label"
    class="kun-chat-reaction-picker flex min-h-0 flex-col"
    :style="{ height: '22rem' }"
  >
    <div class="bg-default/15 mx-1 mt-1 flex h-9 shrink-0 items-center gap-2 rounded-full px-3">
      <KunIcon name="lucide:search" class="text-default-500 text-sm" />
      <input
        ref="searchInput"
        v-model="query"
        type="text"
        enterkeyhint="search"
        autocomplete="off"
        :placeholder="t('chatReactions.search')"
        :aria-label="t('chatReactions.search')"
        class="placeholder:text-foreground-muted min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm"
        @keydown="onSearchKeydown"
      />
    </div>
    <div
      ref="tabStrip"
      role="group"
      :aria-label="t('chatReactions.categories')"
      :class="cn('scrollbar-hide relative flex shrink-0 gap-0.5 overflow-x-auto px-1 py-1 transition-opacity', searching && 'opacity-50')"
    >
      <button
        v-for="(section, i) in whole.sections"
        :key="`${section.type}:${section.category}`"
        type="button"
        :aria-label="sectionLabel(section)"
        :aria-current="!searching && i === currentSection ? 'true' : undefined"
        :title="sectionLabel(section)"
        :class="
          cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full text-lg leading-none transition-colors',
            !searching && i === currentSection ? 'bg-default/25' : 'opacity-70 hover:bg-default/15 hover:opacity-100'
          )
        "
        @click="goToSection(i)"
      >
        <KunIcon v-if="section.type === 'recent'" name="lucide:clock" class="text-default-600 text-base" />
        <KunChatReactionGlyph v-else :option="section.first" image-class="size-5" emoji-class="text-lg leading-none" />
      </button>
    </div>
    <div
      ref="scroller"
      tabindex="-1"
      class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-1 pb-1 outline-none"
      @scroll.passive="onScroll"
    >
      <p v-if="!layout.cells.length" class="text-foreground-muted py-8 text-center text-sm">
        {{ t('chatReactions.empty') }}
      </p>
      <div :style="{ position: 'relative', height: `${layout.height}px` }">
        <template v-for="row in rows" :key="row.top">
          <div
            v-if="row.type === 'header'"
            class="text-foreground-muted flex items-center truncate px-1.5 text-xs font-medium"
            :style="{ position: 'absolute', insetInline: 0, top: `${row.top}px`, height: `${row.height}px` }"
          >
            {{ sectionLabel(layout.sections[row.section]!) }}
          </div>
          <div
            v-else
            class="grid"
            :style="[{ position: 'absolute', insetInline: 0, top: `${row.top}px`, height: `${row.height}px` }, columnStyle]"
          >
            <button
              v-for="cell in row.cells"
              :key="cell.id"
              type="button"
              :data-kun-cell="cell.index"
              :aria-label="cell.option.label"
              :aria-pressed="model === cell.option.key"
              :title="cell.option.label"
              :tabindex="cell.index === active ? 0 : -1"
              :class="cellClass(cell)"
              @click="choose(cell.option.key)"
              @keydown="onKeydown($event, cell.index)"
              @focus="(active = cell.index), (playing = cell.id)"
              @blur="playing = null"
              @pointerenter="playing = cell.id"
              @pointerleave="playing = null"
            >
              <KunChatReactionGlyph
                :option="cell.option"
                :playing="plays(cell.id)"
                image-class="size-8"
                emoji-class="leading-none"
              />
            </button>
          </div>
        </template>
      </div>
    </div>
  </div>

  <div v-else ref="root" role="group" :aria-label="label" class="grid gap-0.5" :style="columnStyle">
    <button
      v-for="cell in layout.cells"
      :key="cell.id"
      type="button"
      :data-kun-cell="cell.index"
      :aria-label="cell.option.label"
      :aria-pressed="model === cell.option.key"
      :title="cell.option.label"
      :tabindex="cell.index === active ? 0 : -1"
      :class="cellClass(cell)"
      @click="choose(cell.option.key)"
      @keydown="onKeydown($event, cell.index)"
      @focus="(active = cell.index), (playing = cell.id)"
      @blur="playing = null"
      @pointerenter="playing = cell.id"
      @pointerleave="playing = null"
    >
      <KunChatReactionGlyph
        :option="cell.option"
        :playing="plays(cell.id)"
        image-class="size-8"
        emoji-class="leading-none"
      />
    </button>
  </div>
</template>
