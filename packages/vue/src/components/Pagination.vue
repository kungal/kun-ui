<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { onKeyStroke } from '@vueuse/core'
import { cn, kunFocusRingClasses, kunRoundedClasses } from '@kungal/ui-core'
import { useResolvedRounded } from '../composables/useResolvedRounded'
import { useKunUniqueId } from '../composables/useKunUniqueId'
import KunButton from './Button.vue'
import KunDrawer from './Drawer.vue'
import KunIcon from './Icon.vue'
import KunPaginationJump from './PaginationJump.vue'
import KunPopover from './Popover.vue'
import { useKunLocale } from '../locale/useKunLocale'
import { hasModifierKey } from '../utils/hasModifierKey'
import type { KunPaginationProps } from './types'

defineOptions({ name: 'KunPagination' })

const { t } = useKunLocale()

const props = defineProps<KunPaginationProps>()

const emit = defineEmits<{
  (e: 'update:currentPage', page: number): void
}>()

const jumpToPage = ref('')
const kunUniqueId = useKunUniqueId('kun-pagination')

// The RENDERED window is decoupled from `currentPage`: during the "highlight
// leads" animation for middle pages the layout lags one step behind the active
// page (see the two-phase watch). `windowPage` drives what's shown; `currentPage`
// drives which button is active.
const windowPage = ref(props.currentPage)

interface PageItem {
  key: string
  page: number | null // null = an ellipsis gap
}
const displayedPages = computed<PageItem[]>(() => {
  const items: PageItem[] = []
  const push = (page: number) => items.push({ key: `p${page}`, page })
  const gap = (side: 'l' | 'r') => items.push({ key: `gap-${side}`, page: null })
  const cur = windowPage.value
  const total = props.totalPage
  const maxVisiblePages = 7

  if (total <= maxVisiblePages) {
    for (let i = 1; i <= total; i++) push(i)
    return items
  }

  push(1)
  if (cur > 3) gap('l')

  let start = Math.max(2, cur - 1)
  let end = Math.min(total - 1, cur + 1)
  if (cur <= 3) end = Math.min(total - 1, 4)
  if (cur >= total - 2) start = Math.max(2, total - 3)

  for (let i = start; i <= end; i++) push(i)

  if (cur < total - 2) gap('r')
  push(total)

  return items
})

const handlePageChange = (page: number) => {
  if (props.isLoading || page === props.currentPage) return
  if (props.totalPage <= 0) return
  emit('update:currentPage', page)
}

// A modified click on a link is the browser's open-in-a-new-tab / new-window /
// download gesture, and this view stays on its page. Emitting for it moved the
// current tab as well: a consumer following the event navigated here while the
// browser opened the new tab.
const handlePageClick = (e: MouseEvent, page: number) => {
  if (props.pageHref && hasModifierKey(e)) return
  handlePageChange(page)
}

const handleJumpToPage = () => {
  if (props.isLoading) return
  const page = parseInt(jumpToPage.value)
  if (page && page >= 1 && page <= props.totalPage) {
    emit('update:currentPage', page)
    jumpToPage.value = ''
  }
}

// ── Compact layout (narrow container) ────────────────────────────────────────
// Up to this many pages, a narrow container still shows every number.
const FEW_PAGES = 5
const pageCount = computed(() => Math.max(1, props.totalPage))
const canJump = computed(() => !props.isLoading && pageCount.value > 1)

const rounded = useResolvedRounded(() => undefined)
const isDrawerOpen = ref(false)
const popoverRef = ref<InstanceType<typeof KunPopover> | null>(null)
const jumpPanelRef = ref<HTMLElement | null>(null)

// The popover toggles on any click that reaches its trigger wrapper, and an
// inactive KunButton is `pointer-events-none`, so clicks on it land here.
const handleJumpTrigger = (e: MouseEvent) => {
  if (!canJump.value) {
    e.stopPropagation()
    return
  }
  if (matchMedia('(max-width: 47.99rem)').matches) {
    e.stopPropagation()
    isDrawerOpen.value = true
  }
}

const handlePanelJump = (page: number) => {
  isDrawerOpen.value = false
  popoverRef.value?.close()
  handlePageChange(page)
}

// ── Sliding active-page indicator (mirrors KunTab's measured indicator) ──────
// A single primary pill is absolutely positioned inside the number-button row
// and slides to the active page (transform + width transition) instead of each
// button toggling a solid fill. Measured from the DOM (offsetLeft/Width), so it
// can't exist in SSR HTML — until mount the active page falls back to a real
// solid KunButton (see the template's variant + `showIndicator`).
const pagesRef = ref<HTMLElement | null>(null)
const pageEls = ref<Record<number, HTMLElement>>({})
const setPageRef = (el: unknown, page: number) => {
  const node =
    el && typeof el === 'object' && '$el' in (el as object)
      ? ((el as { $el?: Element }).$el ?? null)
      : (el as Element | null)
  if (node instanceof HTMLElement) pageEls.value[page] = node
}

const indicatorStyle = ref<Record<string, string>>({})
const updateIndicator = () => {
  const el = pageEls.value[props.currentPage]
  // Zero width: the compact layout is hiding the numbers.
  if (!el || !pagesRef.value || !el.offsetWidth) {
    indicatorStyle.value = {}
    return
  }
  indicatorStyle.value = {
    transform: `translate(${el.offsetLeft}px, ${el.offsetTop}px)`,
    width: `${el.offsetWidth}px`,
    height: `${el.offsetHeight}px`,
  }
}

const hasMounted = ref(false)
const showIndicator = computed(
  () => hasMounted.value && Object.keys(indicatorStyle.value).length > 0
)

// Bumped on every page change so the inner pill re-keys → replays the "pop".
const popKey = ref(0)

// Re-measure the pill whenever the RENDERED layout changes (window shift,
// totalPage change) — this is what recenters it in Phase B. Wait a paint frame
// so TransitionGroup has taken leaving numbers out of flow (else the row hasn't
// recentred yet and we'd measure the wrong slot).
watch(displayedPages, () => {
  nextTick(() => {
    if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(updateIndicator)
    else updateIndicator()
  })
})

// ── Two-phase "highlight leads" for middle pages ─────────────────────────────
// A centered page keeps the active button in the same pixel slot, so a plain
// slide looks static. When both the old and new page are centered and adjacent:
//   Phase A — keep the old layout; slide the pill onto the NEW page (already on
//             screen at the neighbouring slot): the highlight "covers" it.
//   Phase B — shift the window; the number row FLIP-scrolls to recenter and the
//             pill rides back to the middle with it.
// Every other move (edges, non-adjacent jumps) shifts the window immediately and
// the pill just slides/pops.
const isCentered = (p: number) =>
  props.totalPage > 7 && p > 3 && p < props.totalPage - 2
const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches

let phaseTimer: ReturnType<typeof setTimeout> | null = null
const PHASE_MS = 150

watch(
  () => props.currentPage,
  (newP, oldP) => {
    popKey.value++
    if (phaseTimer) {
      clearTimeout(phaseTimer)
      phaseTimer = null
    }
    const lead =
      Math.abs(newP - oldP) === 1 &&
      isCentered(newP) &&
      isCentered(oldP) &&
      !!pageEls.value[newP] &&
      !prefersReducedMotion()

    if (lead) {
      // Phase A: layout stays; pill covers the new page in the current window.
      nextTick(updateIndicator)
      phaseTimer = setTimeout(() => {
        phaseTimer = null
        // Phase B: recompute the window → the displayedPages watch re-measures
        // the pill (now centered) while the row FLIP-scrolls to meet it.
        windowPage.value = newP
      }, PHASE_MS)
    } else {
      windowPage.value = newP
      nextTick(updateIndicator)
    }
  }
)

let resizeObserver: ResizeObserver | null = null
onMounted(() => {
  hasMounted.value = true
  nextTick(updateIndicator)
  if (typeof ResizeObserver !== 'undefined' && pagesRef.value) {
    resizeObserver = new ResizeObserver(() => updateIndicator())
    resizeObserver.observe(pagesRef.value)
  }
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  if (phaseTimer) clearTimeout(phaseTimer)
})

// White text on the pill once it's measured (the light variant's text-primary-text is
// overridden by tailwind-merge); match the pill's timing so text + pill land
// together. Reserve `relative z-10` so buttons sit above the sliding pill.
// When a number leaves it becomes `position: absolute` (so the row recenters at
// once). Absolute with no offsets snaps to the container origin — right on top of
// page "1". So pin its current spot the frame BEFORE it detaches, and it fades
// where it stood instead of flashing over "1".
const onNumBeforeLeave = (el: Element) => {
  const e = el as HTMLElement
  e.style.left = `${e.offsetLeft}px`
  e.style.top = `${e.offsetTop}px`
}

const pageButtonClass = (page: number) =>
  cn(
    'relative z-10 duration-150 ease-kun-standard',
    props.currentPage === page && showIndicator.value && 'text-primary-foreground'
  )

const KEY_OWNING_ROLES = new Set([
  'tab',
  'option',
  'menuitem',
  'menuitemradio',
  'menuitemcheckbox',
  'slider',
  'spinbutton',
  'combobox',
  'tree',
  'treeitem',
])
const navRef = ref<HTMLElement | null>(null)

// The arrow keys page from anywhere on the page, so this listener sees every
// keystroke and has to leave alone the ones that are not a request to page:
//   - with a modifier it is a browser or OS shortcut: Alt+ArrowLeft is Back,
//     and it paged the list as well.
//   - already `defaultPrevented`: another handler consumed it. An open
//     KunLightbox paged its image and the list behind it on one keystroke.
//   - in a field, or on a widget that owns the arrow keys itself.
//   - in this pagination's own jump popover.
//   - inside a modal this pagination is not part of, or with this pagination
//     `inert` behind one: the page behind a modal is out of reach.
const isForeignKeystroke = (e: KeyboardEvent) => {
  if (e.defaultPrevented || hasModifierKey(e)) return true
  if (navRef.value?.closest('[inert]')) return true
  const t = e.target
  if (!(t instanceof HTMLElement)) return false
  if (t.isContentEditable || jumpPanelRef.value?.contains(t)) return true
  const tag = t.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  const role = t.getAttribute('role')
  if (role && KEY_OWNING_ROLES.has(role)) return true
  const modal = t.closest('[aria-modal="true"], dialog[open]')
  return !!modal && !modal.contains(navRef.value)
}

onKeyStroke('ArrowLeft', (e) => {
  if (isForeignKeystroke(e)) return
  if (props.currentPage > 1) handlePageChange(props.currentPage - 1)
})

onKeyStroke('ArrowRight', (e) => {
  if (isForeignKeystroke(e)) return
  if (props.currentPage < props.totalPage) handlePageChange(props.currentPage + 1)
})
</script>

<template>
  <nav
    ref="navRef"
    :aria-label="t('pagination.nav')"
    class="kun-pagination w-full"
    :data-few="totalPage <= FEW_PAGES || undefined"
  >
    <div class="kun-pagination__row flex flex-wrap items-center justify-between gap-4">
      <div class="kun-pagination__main flex items-center gap-2">
        <div
          class="kun-pagination__strip flex items-center gap-2"
          :class="kunRoundedClasses[rounded]"
        >
          <!-- `aria-current` is cleared on prev / next: RouterLink sets it on any
               link whose path is the current route's, ignoring the query, so with
               `?page=N` hrefs both were announced as the current page. -->
          <KunButton
            :is-icon-only="true"
            variant="light"
            size="sm"
            :aria-label="t('pagination.prev')"
            :href="pageHref && currentPage > 1 ? pageHref(currentPage - 1) : undefined"
            :disabled="isLoading || currentPage <= 1"
            focusable-when-disabled
            :class="[
              'kun-pagination__step',
              { 'cursor-not-allowed opacity-50': isLoading || currentPage <= 1 },
            ]"
            :aria-current="undefined"
            @click="handlePageClick($event, currentPage - 1)"
          >
            <KunIcon name="lucide:chevron-left" />
          </KunButton>

          <div ref="pagesRef" class="kun-pagination__pages relative flex items-center gap-1">
            <!-- The active-page pill (measured; absent until mounted). Outer slides
                 (translate + width); inner replays a scale "pop" on each change. -->
            <div
              v-if="showIndicator"
              aria-hidden="true"
              class="kun-page-indicator absolute top-0 left-0"
              :style="indicatorStyle"
            >
              <div :key="popKey" class="kun-page-pop bg-primary rounded-kun-md h-full w-full" />
            </div>
            <!-- The number row FLIP-scrolls (`-move`) when the window shifts.
                 `relative` so a leaving number's `position: absolute` is contained
                 HERE (staying where it was) instead of jumping to the outer origin
                 and flashing over page 1. -->
            <TransitionGroup
              tag="div"
              name="kun-page-num"
              class="kun-pagination__numbers relative flex items-center gap-1"
              @before-leave="onNumBeforeLeave"
            >
              <template v-for="it in displayedPages">
                <KunButton
                  v-if="it.page !== null"
                  :key="it.key"
                  :ref="(el: unknown) => setPageRef(el, it.page as number)"
                  :variant="currentPage === it.page && !showIndicator ? 'solid' : 'light'"
                  size="sm"
                  :disabled="isLoading"
                  focusable-when-disabled
                  :href="pageHref ? pageHref(it.page) : undefined"
                  :aria-label="t('pagination.page', { page: it.page })"
                  :aria-current="currentPage === it.page ? 'page' : undefined"
                  :class-name="pageButtonClass(it.page)"
                  @click="handlePageClick($event, it.page)"
                >
                  {{ it.page }}
                </KunButton>
                <span v-else :key="it.key" class="px-2">...</span>
              </template>
            </TransitionGroup>
          </div>

          <!-- Stands in for the numbers when the container is narrow. They stay in
               the HTML, so `pageHref` links are still crawlable. -->
          <div class="kun-pagination__compact">
            <KunPopover
              ref="popoverRef"
              position="top"
              full-width
              :aria-label="t('pagination.jumpLabel')"
              inner-class="border-kun w-72 border p-4"
            >
              <template #trigger>
                <div @click="handleJumpTrigger">
                  <KunButton
                    variant="light"
                    color="default"
                    size="sm"
                    full-width
                    :disabled="!canJump"
                    focusable-when-disabled
                    :aria-label="
                      t('pagination.jumpOpen', { page: currentPage, total: pageCount })
                    "
                    class-name="kun-pagination__trigger tabular-nums"
                  >
                    <span class="font-semibold underline decoration-1 underline-offset-[6px]">{{ currentPage }}</span>
                    <span class="text-foreground-muted font-normal">/ {{ pageCount }}</span>
                  </KunButton>
                </div>
              </template>
              <div ref="jumpPanelRef">
                <KunPaginationJump
                  :current-page="currentPage"
                  :total-page="pageCount"
                  @jump="handlePanelJump"
                />
              </div>
            </KunPopover>
          </div>

          <KunButton
            :is-icon-only="true"
            variant="light"
            size="sm"
            :aria-label="t('pagination.next')"
            :href="pageHref && currentPage < totalPage ? pageHref(currentPage + 1) : undefined"
            :disabled="isLoading || currentPage >= totalPage"
            focusable-when-disabled
            :class="[
              'kun-pagination__step',
              { 'cursor-not-allowed opacity-50': isLoading || currentPage >= totalPage },
            ]"
            :aria-current="undefined"
            @click="handlePageClick($event, currentPage + 1)"
          >
            <KunIcon name="lucide:chevron-right" />
          </KunButton>
        </div>

        <div class="kun-pagination__hint text-foreground-muted items-center gap-2 text-sm whitespace-nowrap">
          {{ t('pagination.hintBefore') }} <KunIcon name="lucide:arrow-left" />
          <KunIcon name="lucide:arrow-right" /> {{ t('pagination.hintAfter') }}
        </div>
      </div>

      <div class="kun-pagination__jumper flex items-center gap-2">
        <label :for="kunUniqueId" class="text-sm whitespace-nowrap">{{ t('pagination.jumpLabel') }}</label>
        <!-- `readonly`, not `disabled`: Enter here starts the load that sets
             `isLoading`, and a natively disabled field drops focus to <body> in
             Firefox. -->
        <input
          :id="kunUniqueId"
          v-model="jumpToPage"
          type="number"
          enterkeyhint="go"
          :readonly="isLoading"
          :aria-disabled="isLoading || undefined"
          min="1"
          :max="totalPage"
          :class="
            cn(
              cn(
                'bg-content1 shadow-kun-sm border-kun w-24 rounded-kun-md border px-2 py-1 text-sm transition-[color,box-shadow]',
                kunFocusRingClasses.default
              ),
              isLoading && 'cursor-not-allowed opacity-50'
            )
          "
          @keyup.enter="handleJumpToPage"
        />
        <KunButton size="sm" :disabled="isLoading" focusable-when-disabled @click="handleJumpToPage">
          {{ t('pagination.jump') }}
        </KunButton>
      </div>
    </div>

    <KunDrawer
      v-model="isDrawerOpen"
      placement="bottom"
      size="sm"
      :title="t('pagination.jumpLabel')"
      inner-class-name="h-auto"
    >
      <KunPaginationJump
        touch
        :current-page="currentPage"
        :total-page="pageCount"
        style="padding-bottom: env(safe-area-inset-bottom)"
        @jump="handlePanelJump"
      />
    </KunDrawer>
  </nav>
</template>

<style scoped>
/* The layout follows the container, not the viewport: a paginated sidebar is as
   narrow as a phone. Measured: the number strip is 425px wide with 4-digit
   pages and 479px with 5, the jump field 240px, the arrow-key hint 220px. */
.kun-pagination {
  container: kun-pagination / inline-size;
}
.kun-pagination__compact,
.kun-pagination__hint {
  display: none;
}
@container kun-pagination (width >= 58rem) {
  .kun-pagination__hint {
    display: flex;
  }
}
@container kun-pagination (width < 44rem) {
  .kun-pagination__row {
    justify-content: center;
  }
}
@container kun-pagination (width < 30rem) {
  .kun-pagination__main,
  .kun-pagination__strip {
    width: 100%;
  }
  .kun-pagination__strip {
    gap: 0.25rem;
    justify-content: space-between;
  }
  .kun-pagination__jumper {
    display: none;
  }
  .kun-pagination__step,
  .kun-pagination__trigger {
    min-width: 44px;
    min-height: 44px;
  }
  .kun-pagination__step {
    font-size: 1.25rem;
  }
  .kun-pagination:not([data-few]) .kun-pagination__pages {
    display: none;
  }
  .kun-pagination:not([data-few]) .kun-pagination__compact {
    display: block;
    flex: 1 1 0%;
  }
  /* One bordered bar in neutral colours: tinted arrows beside a neutral page
     indicator looked like two unrelated controls. */
  .kun-pagination:not([data-few]) .kun-pagination__strip {
    gap: 0;
    border: 1px solid var(--color-kun-border);
    background-color: var(--color-content1);
  }
  .kun-pagination:not([data-few]) .kun-pagination__step {
    flex: 0 1 3.5rem;
    color: var(--color-foreground);
  }
  /* Only the bar's own four corners are round. Squared here rather than clipped
     with `overflow: hidden` on the bar, which would cut off the focus rings. */
  .kun-pagination:not([data-few]) .kun-pagination__step:first-child {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  .kun-pagination:not([data-few]) .kun-pagination__step:last-child {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  .kun-pagination:not([data-few]) .kun-pagination__trigger {
    border-radius: 0;
    padding-inline: 0.5rem;
  }
  .kun-pagination__pages,
  .kun-pagination__numbers {
    flex: 1 1 0%;
    justify-content: center;
    min-width: 0;
  }
  .kun-pagination__numbers > * {
    flex: 1 1 0%;
    min-width: 0;
    max-width: 44px;
    min-height: 44px;
    padding-inline: 0;
  }
}

/* Slide the pill on the compositor (transform) + width. Matched to the row's
   FLIP + the two-phase timing (PHASE_MS in the script) so the pill and the
   scrolling numbers move in lockstep. */
.kun-page-indicator {
  transition:
    transform 150ms var(--ease-kun-standard),
    width 150ms var(--ease-kun-standard);
}

/* The number row FLIP-scrolls to its new positions when the ellipsis window
   shifts — this is the "numbers slide" half of the middle-page choreography.
   Entering/leaving edge numbers just appear/disappear. */
.kun-page-num-move {
  transition: transform 150ms var(--ease-kun-standard);
}
/* Leaving edge numbers go out of flow AT ONCE so the row recenters immediately
   (the pill measures the settled layout) — they just fade where they were.
   Entering numbers fade in. */
.kun-page-num-enter-active {
  transition: opacity 150ms var(--ease-kun-standard);
}
.kun-page-num-leave-active {
  position: absolute;
  transition: opacity 120ms var(--ease-kun-standard);
}
.kun-page-num-enter-from,
.kun-page-num-leave-to {
  opacity: 0;
}

/* "Pop": the pill lifts (scale up + colored shadow), overshoots slightly, then
   settles back over the number — an elastic "peel up then cover" feel. Re-keyed
   per page change, so it replays every time (incl. when the pill doesn't move). */
.kun-page-pop {
  animation: kun-page-pop 340ms var(--ease-kun-standard);
  transform-origin: center;
  will-change: transform;
}
@keyframes kun-page-pop {
  0% {
    transform: scale(1);
  }
  38% {
    transform: scale(1.1);
    box-shadow: 0 4px 12px -5px color-mix(in oklch, var(--color-primary) 45%, transparent);
  }
  68% {
    transform: scale(0.98);
  }
  100% {
    transform: scale(1);
    box-shadow: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .kun-page-indicator {
    transition: none;
  }
  .kun-page-pop {
    animation: none;
  }
  .kun-page-num-move {
    transition: none;
  }
}

@media (hover: hover) {
  @container kun-pagination (width < 30rem) {
    .kun-pagination:not([data-few]) .kun-pagination__step:hover {
      background-color: color-mix(in oklab, var(--color-default) 20%, transparent);
    }
  }
}
</style>
