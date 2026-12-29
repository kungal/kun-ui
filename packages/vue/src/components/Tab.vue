<script setup lang="ts" generic="T extends KunTabItem = KunTabItem">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import {
  cn,
  kunBgClasses,
  kunSolidBgClasses,
  kunSolidFgClasses,
  kunTextClasses,
  kunBorderClasses,
} from '@kungal/ui-core'
import { useKunUIConfig } from '../config/useKunUIConfig'
import { kunTabId, kunTabPanelId } from '../composables/tabPanelsContext'
import KunIcon from './Icon.vue'
import KunScrollEdgeButton from './ScrollEdgeButton.vue'
import type { KunTabItem, KunTabColor, KunTabSize, KunTabProps } from './types'

// Nuxt-decoupled Tab. Two coupling points fixed:
//   - `navigateTo(href)` → `config.navigate(href)` (injectable; the Nuxt
//     layer wires it to NuxtLink's navigateTo, plain Vue does a full nav)
//   - `import.meta.dev` → `process.env.NODE_ENV`. NOT `import.meta.env.DEV`:
//     Vite folds that to `false` while building THIS package, so the warning was
//     stripped from the published bundle and could never reach the app that
//     needs it. NODE_ENV is substituted by the CONSUMER's bundler instead.
defineOptions({ name: 'KunTab' })

const props = withDefaults(defineProps<KunTabProps<T>>(), {
  variant: 'underlined',
  color: 'primary',
  size: 'md',
  orientation: 'horizontal',
  fullWidth: false,
  // `align` is intentionally left undefined here so the default can be
  // orientation-aware — see `resolvedAlign`.
  disabled: false,
  disableAnimation: false,
  scrollable: false,
  scrollButtons: true,
  iconSize: '1em',
  className: '',
  innerClassName: '',
})

const value = defineModel<string>({ required: true })
const emit = defineEmits<{ change: [value: string] }>()
const config = useKunUIConfig()

const isVertical = computed(() => props.orientation === 'vertical')

const sizeClasses: Record<KunTabSize, string> = {
  sm: 'text-sm px-2.5 py-1.5',
  md: 'text-sm px-3 py-2',
  lg: 'text-base px-4 py-2.5',
}

const sizeGap: Record<KunTabSize, string> = {
  sm: 'gap-1',
  md: 'gap-1.5',
  lg: 'gap-2',
}

const tabRefs = ref<HTMLElement[]>([])

const setTabRef = (
  el: Element | null | { $el?: Element } | undefined,
  idx: number
) => {
  const node =
    el && typeof el === 'object' && '$el' in el
      ? ((el as { $el?: Element }).$el ?? null)
      : (el as Element | null)
  if (node instanceof HTMLElement) {
    tabRefs.value[idx] = node
  } else if (el != null && process.env.NODE_ENV !== 'production') {
    console.warn('[KunTab] unexpected ref payload at index', idx, el)
  }
}

const currentIndex = computed(() =>
  props.items.findIndex((i) => i.value === value.value)
)

const indicatorStyle = ref<Record<string, string>>({})

const updateIndicator = () => {
  const idx = currentIndex.value
  const el = tabRefs.value[idx]
  if (!el) {
    indicatorStyle.value = {}
    return
  }
  const isLine = props.variant === 'underlined'
  if (isVertical.value) {
    indicatorStyle.value = isLine
      ? {
          transform: `translateY(${el.offsetTop}px)`,
          height: `${el.offsetHeight}px`,
          width: '2px',
        }
      : {
          transform: `translate(${el.offsetLeft}px, ${el.offsetTop}px)`,
          width: `${el.offsetWidth}px`,
          height: `${el.offsetHeight}px`,
        }
  } else {
    indicatorStyle.value = isLine
      ? {
          transform: `translateX(${el.offsetLeft}px)`,
          width: `${el.offsetWidth}px`,
          height: '2px',
        }
      : {
          transform: `translate(${el.offsetLeft}px, ${el.offsetTop}px)`,
          width: `${el.offsetWidth}px`,
          height: `${el.offsetHeight}px`,
        }
  }
}

watch(
  [value, () => props.items.length, () => props.orientation],
  () =>
    nextTick(() => {
      updateIndicator()
      updateOverflow()
      scrollActiveIntoView()
    }),
  { immediate: true }
)

// The sliding indicator is measured from the DOM (offsetLeft/offsetWidth), so it
// CANNOT exist in server-rendered HTML — until the client mounts, the active tab
// falls back to a CSS highlight (see tabClasses, gated on `!showIndicator`).
// Measure on mount (the DOM is guaranteed present) and re-measure whenever the
// list resizes — web-font swaps, container width changes and item changes all
// shift tab widths, which would otherwise leave the indicator stale.
const listRef = ref<HTMLElement | null>(null)
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  nextTick(() => {
    updateIndicator()
    updateOverflow()
    // Jump (no animation) on first paint — the active tab must simply *be*
    // in view, not slide there.
    scrollActiveIntoView(false)
  })
  if (typeof ResizeObserver !== 'undefined') {
    // Re-measure on any size change: the container width drives overflow, the
    // list width (item / web-font changes) drives the indicator.
    resizeObserver = new ResizeObserver(() => {
      updateIndicator()
      updateOverflow()
    })
    if (listRef.value) resizeObserver.observe(listRef.value)
    if (scrollRef.value) resizeObserver.observe(scrollRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

// ---- Horizontal overflow: auto-scroll with edge fade + chevron affordances ----
// A horizontal tab strip that outgrows its container must never widen the page.
// The viewport is ALWAYS an overflow-x scroll container (a no-op while the tabs
// fit). When they don't, we fade the overflowing edge to transparent with a CSS
// mask — background-independent, unlike a colored scroll shadow that blends in —
// and float a chevron on each scrollable side. The active tab is kept in view.
const scrollRef = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)

const updateOverflow = () => {
  const vp = scrollRef.value
  if (!vp || isVertical.value) {
    canScrollLeft.value = false
    canScrollRight.value = false
    return
  }
  const max = vp.scrollWidth - vp.clientWidth
  // 1px slack absorbs sub-pixel rounding so a fully-scrolled edge doesn't keep
  // a phantom chevron / fade.
  canScrollLeft.value = vp.scrollLeft > 1
  canScrollRight.value = vp.scrollLeft < max - 1
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Keep the active tab inside the viewport, padded so it never hides under the
// fade / chevron. Called on selection change, mount and item changes.
const SCROLL_PAD = 44
const scrollActiveIntoView = (smooth = true) => {
  const vp = scrollRef.value
  const el = tabRefs.value[currentIndex.value]
  if (!vp || !el || isVertical.value) return
  const left = el.offsetLeft
  const right = left + el.offsetWidth
  const viewLeft = vp.scrollLeft
  const viewRight = viewLeft + vp.clientWidth
  const behavior: ScrollBehavior =
    smooth && !prefersReducedMotion() ? 'smooth' : 'auto'
  if (left < viewLeft + SCROLL_PAD) {
    vp.scrollTo({ left: Math.max(0, left - SCROLL_PAD), behavior })
  } else if (right > viewRight - SCROLL_PAD) {
    vp.scrollTo({ left: right - vp.clientWidth + SCROLL_PAD, behavior })
  }
}

const onViewportScroll = () => updateOverflow()

// The indicator is absolutely positioned inside the list, so it counted toward
// the viewport's scrollWidth. A resize measured it mid-slide at its old, wider
// spot (scrollWidth 360 against clientWidth 344), showed the chevron, and
// nothing re-measured once it settled. Clipping the list keeps the indicator
// out of the overflow, in flight or a rounding pixel past the last tab.
const listStyle = computed(() => (isVertical.value ? undefined : { overflowX: 'clip' as const }))

// Chevrons show only when the consumer opted in (default) AND that side can
// scroll. `scrollButtons=false` keeps the fade but drops the buttons.
const showButtons = computed(
  () => !isVertical.value && props.scrollButtons !== false
)

// Background-independent edge fade: mask the tab strip itself to transparent on
// whichever side(s) can still scroll. Works over ANY page background.
const FADE = '1.75rem'
const maskStyle = computed(() => {
  if (isVertical.value || (!canScrollLeft.value && !canScrollRight.value)) {
    return {}
  }
  const stops: string[] = []
  stops.push(canScrollLeft.value ? 'transparent 0' : '#000 0')
  if (canScrollLeft.value) stops.push(`#000 ${FADE}`)
  if (canScrollRight.value) stops.push(`#000 calc(100% - ${FADE})`)
  stops.push(canScrollRight.value ? 'transparent 100%' : '#000 100%')
  const gradient = `linear-gradient(to right, ${stops.join(', ')})`
  return { maskImage: gradient, WebkitMaskImage: gradient }
})

const focusTab = (idx: number) => {
  const el = tabRefs.value[idx]
  if (el) el.focus({ preventScroll: true })
}

const moveFocus = (delta: number, e?: KeyboardEvent) => {
  e?.preventDefault()
  const enabled = props.items
    .map((it, i) => (it.disabled || props.disabled ? -1 : i))
    .filter((i) => i >= 0)
  if (!enabled.length) return
  const cur = enabled.indexOf(currentIndex.value)
  let nextIdx: number | undefined
  if (cur < 0) {
    nextIdx = enabled[delta > 0 ? 0 : enabled.length - 1]
  } else {
    nextIdx = enabled[(cur + delta + enabled.length) % enabled.length]
  }
  if (nextIdx === undefined) return
  const item = props.items[nextIdx]
  if (item) {
    void selectTab(item, nextIdx)
    focusTab(nextIdx)
  }
}

const onKeydown = (e: KeyboardEvent, idx: number) => {
  if (props.disabled || isNav.value) return
  const forward = isVertical.value ? 'ArrowDown' : 'ArrowRight'
  const backward = isVertical.value ? 'ArrowUp' : 'ArrowLeft'
  switch (e.key) {
    case forward:
      moveFocus(1, e)
      break
    case backward:
      moveFocus(-1, e)
      break
    case 'Home':
      e.preventDefault()
      {
        const first = props.items.findIndex(
          (it) => !(it.disabled || props.disabled)
        )
        if (first >= 0 && props.items[first]) {
          void selectTab(props.items[first], first)
          focusTab(first)
        }
      }
      break
    case 'End':
      e.preventDefault()
      for (let i = props.items.length - 1; i >= 0; i--) {
        const it = props.items[i]
        if (it && !(it.disabled || props.disabled)) {
          void selectTab(it, i)
          focusTab(i)
          break
        }
      }
      break
    case 'Enter':
    case ' ': {
      e.preventDefault()
      const item = props.items[idx]
      if (item) void selectTab(item, idx)
      break
    }
  }
}

const selectTab = async (item: KunTabItem, _idx: number) => {
  if (props.disabled || item.disabled) return
  // `change` only fires when value actually changes (idempotent re-click is
  // not a "change"). Href navigation still happens on every click.
  if (value.value !== item.value) {
    value.value = item.value
    emit('change', item.value)
  }
  if (item.href) {
    await config.navigate(item.href)
  }
}

// `href` tabs render a real <a> / link (crawlable, works without JS). With JS we
// intercept the click and route through config.navigate (SPA under Nuxt) so we
// don't double-navigate; without JS the native href is the graceful fallback.
const tabIs = (item: KunTabItem) => (item.href ? config.linkComponent : 'button')
const tabBindings = (item: KunTabItem) => {
  if (!item.href) return { type: 'button', disabled: item.disabled || props.disabled }
  return typeof config.linkComponent === 'string'
    ? { href: item.href }
    : { to: item.href }
}
const onTabClick = (e: MouseEvent, item: KunTabItem, idx: number) => {
  if (!item.href) {
    void selectTab(item, idx)
    return
  }
  if (item.disabled || props.disabled) {
    e.preventDefault()
    return
  }
  // A modified click is the browser's "open in a new tab / window" gesture, not
  // a selection. Swallowing it navigated the CURRENT page instead and lost the
  // new tab; Radix and Reka both guard their link handler with `!event.metaKey`
  // for this. The current page has not changed, so `value` must not move either.
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey
  ) {
    return
  }
  e.preventDefault()
  void selectTab(item, idx)
}
const tabIdFor = (v: string) => kunTabId(props.name, v)
const panelIdFor = (v: string) => kunTabPanelId(props.name, v)

// A tab controls a panel; a link goes to a page. When every item carries an
// `href` there is no panel anywhere on the page, so the strip is navigation and
// must not claim otherwise: the APG requires `role="tab"` to carry
// "aria-controls referring to its associated tabpanel element", and ours pointed
// at an id that was never rendered. Navigation is marked the way every nav
// primitive marks it (Radix / Reka / Base UI / Fluent all map an `active` flag
// to `aria-current="page"`), and links stay individually tabbable — roving
// tabindex plus arrow-key activation would have moved focus between pages.
const isNav = computed(
  () => props.items.length > 0 && props.items.every((i) => !!i.href)
)

const listA11y = computed(() =>
  isNav.value ? {} : { role: 'tablist', 'aria-orientation': props.orientation }
)

// `aria-controls` names a panel only while it is on the page. A strip that filters a
// list has none, and with `mount="lazy"` or `"unmount"` most are missing; every tab
// used to point at an id that did not exist (axe: "Invalid ARIA attribute value").
const renderedPanels = shallowRef<ReadonlySet<string>>(new Set())
const findPanels = () => {
  if (isNav.value) return
  const found = props.items
    .map((item) => item.value)
    .filter((v) => document.getElementById(panelIdFor(v)))
  if (
    found.length !== renderedPanels.value.size ||
    found.some((v) => !renderedPanels.value.has(v))
  ) {
    renderedPanels.value = new Set(found)
  }
}
onMounted(() => nextTick(findPanels))
watch([value, () => props.items, () => props.name], () => nextTick(findPanels))

const tabA11y = (item: KunTabItem) => {
  const off = item.disabled || props.disabled
  if (isNav.value) {
    return {
      'aria-current': isSelected(item) ? ('page' as const) : undefined,
      'aria-disabled': off || undefined,
      tabindex: off ? -1 : undefined,
    }
  }
  return {
    role: 'tab',
    'aria-controls': renderedPanels.value.has(item.value) ? panelIdFor(item.value) : undefined,
    'aria-selected': isSelected(item),
    'aria-disabled': off,
    tabindex: isSelected(item) && !off ? 0 : -1,
  }
}

const isSelected = (item: KunTabItem) => value.value === item.value

// ROOT — the positioning context for the chevron overlays. `max-w-full` (or a
// full-width flex row) clamps it to the parent so an overflowing strip never
// widens the page; the viewport inside then scrolls.
const rootClasses = computed(() =>
  cn(
    'relative',
    isVertical.value
      ? cn('inline-flex flex-col', props.fullWidth && 'w-full')
      : props.fullWidth
        ? 'flex w-full'
        : 'inline-flex max-w-full',
    props.disabled && 'opacity-50 cursor-not-allowed',
    props.className
  )
)

// VIEWPORT — the scroll container. Horizontal tabs always contain their overflow
// (min-w-0 lets the flex item shrink below its content so overflow-x actually
// kicks in); a vertical column opts in via `scrollable`.
const viewportClasses = computed(() =>
  isVertical.value
    ? cn(
        props.scrollable && 'max-h-full min-h-0 overflow-y-auto scrollbar-hide',
        props.fullWidth && 'w-full'
      )
    : cn(
        'min-w-0 max-w-full overflow-x-auto scrollbar-hide',
        props.fullWidth && 'flex-1'
      )
)

const listClasses = computed(() => {
  const base = isVertical.value
    ? cn('relative flex flex-col items-stretch', sizeGap[props.size])
    : // `w-max` lets the row grow past the viewport (so it scrolls); a
      // full-width row is at least as wide as the viewport, and its `flex-1`
      // tabs share that width. With a bare `w-full` the row filled the
      // viewport but the tabs stayed packed at the start.
      cn(
        'relative flex items-center',
        props.fullWidth ? 'w-max min-w-full' : 'w-max',
        sizeGap[props.size]
      )
  switch (props.variant) {
    case 'underlined':
      // No static track line — only the sliding active indicator.
      return cn(base, props.innerClassName)
    case 'solid':
    case 'light':
      return cn(
        base,
        'border border-kun rounded-kun-lg p-1 bg-content2/30',
        props.innerClassName
      )
    case 'bordered':
      return cn(
        base,
        'border border-kun rounded-kun-lg p-1',
        props.innerClassName
      )
    case 'pills':
      return cn(base, props.innerClassName)
    default:
      return cn(base, props.innerClassName)
  }
})

const alignClass: Record<NonNullable<KunTabProps['align']>, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
}

// Default alignment is orientation-aware: a vertical tab list reads as a nav
// column, where left-aligned labels are the convention, so it defaults to
// 'start'. Horizontal tabs keep the classic centered look. An explicit `align`
// prop overrides either way.
const resolvedAlign = computed(
  () => props.align ?? (isVertical.value ? 'start' : 'center')
)

// `:hover` matches a disabled button too, so a disabled tab lit up under the
// pointer.
const unselected = 'text-foreground-muted not-aria-disabled:hover:text-foreground'

const tabClasses = (item: KunTabItem) => {
  const selected = isSelected(item)
  const base = cn(
    // Match the sliding indicator's duration + easing (--kun-dur-base /
    // ease-kun-standard) so the active tab's text color tracks the pill in
    // lockstep. With the Tailwind default (150ms) the text turned its final
    // color ~100ms BEFORE the 250ms pill arrived — e.g. solid/pills went white
    // over the still-uncovered light background and read as "invisible until the
    // animation finished". Now both land together.
    'relative z-10 inline-flex items-center cursor-pointer select-none whitespace-nowrap transition-colors duration-kun-base ease-kun-standard',
    // Inset, because the scrolling viewport clipped an outside focus ring to its
    // side edges on the underlined and pills lists, which have no padding. In
    // the tab's own text colour, because the base primary ring vanished inside
    // a selected primary solid or pills tab — and focus follows selection.
    // Unprefixed, not `focus-visible:`: `transition-colors` covers
    // outline-color, so a ring recoloured only on focus tweened out of the base
    // layer's resting primary, ~250ms of primary over a white label.
    '-outline-offset-2 outline-current/50',
    alignClass[resolvedAlign.value],
    sizeClasses[props.size],
    sizeGap[props.size],
    item.disabled && 'opacity-50',
    // Here, not only on the root: each tab's own `cursor-pointer` overrode the
    // root's cursor on a disabled strip.
    (item.disabled || props.disabled) && 'cursor-not-allowed',
    props.fullWidth && (isVertical.value ? 'w-full' : 'flex-1')
  )
  // These three variants show the active state via the JS-measured sliding
  // indicator, which is absent until the client mounts. `!showIndicator` is true
  // on the server and through hydration, so the selected tab carries a CSS-only
  // active highlight then; once the indicator is measured it takes over and this
  // fallback drops — no hydration mismatch (the swap happens post-mount).
  const fallback = !showIndicator.value
  switch (props.variant) {
    case 'underlined':
      // The pre-hydration underline is drawn via an inline box-shadow (see
      // tabStyle) rather than a class — an arbitrary inset-shadow utility isn't
      // reliably generated, and an inline style always renders in SSR HTML.
      return cn(
        base,
        selected
          ? kunTextClasses[props.color]
          : unselected
      )
    case 'solid':
      return cn(
        base,
        'rounded-kun-md',
        selected
          ? cn(
              kunSolidFgClasses[props.color],
              fallback && kunSolidBgClasses[props.color]
            )
          : unselected
      )
    case 'light':
      return cn(
        base,
        'rounded-kun-md',
        selected
          ? cn(kunTextClasses[props.color], fallback && softBgByColor[props.color])
          : unselected
      )
    case 'bordered':
      // Reserve the border width (transparent) on every tab so the sliding
      // outline never nudges layout; draw the colored border only in the
      // pre-hydration fallback, else the indicator owns it.
      return cn(
        base,
        'rounded-kun-md border border-transparent',
        selected
          ? cn(kunTextClasses[props.color], fallback && kunBorderClasses[props.color])
          : unselected
      )
    case 'pills':
      return cn(
        base,
        'rounded-full',
        selected
          ? cn(
              kunSolidFgClasses[props.color],
              fallback && kunSolidBgClasses[props.color]
            )
          : unselected
      )
    default:
      return base
  }
}

// SSR / pre-hydration fallback for the underlined variant: a 2px inset bar on the
// active tab itself (currentColor = its active text color). Must sit on the SAME
// edge the measured indicator will — LEFT for vertical, BOTTOM for horizontal —
// otherwise the bar visibly jumps (bottom → left) when the measured indicator
// takes over after hydration. Inline so it always renders server-side.
const tabStyle = (item: KunTabItem) =>
  props.variant === 'underlined' && isSelected(item) && !showIndicator.value
    ? {
        boxShadow: isVertical.value
          ? 'inset 2px 0 0 0 currentColor'
          : 'inset 0 -2px 0 0 currentColor',
      }
    : undefined

// Soft tint for the light variant's sliding panel (15% — a touch stronger
// than @kungal/ui-core's kunSoftBgClasses 5%). Static literals for the JIT.
const softBgByColor: Record<KunTabColor, string> = {
  default: 'bg-default/15',
  primary: 'bg-primary/15',
  secondary: 'bg-secondary/15',
  success: 'bg-success/15',
  warning: 'bg-warning/15',
  danger: 'bg-danger/15',
  info: 'bg-info/15',
}

const indicatorClasses = computed(() => {
  switch (props.variant) {
    case 'underlined':
      return cn(
        'absolute rounded-full',
        kunBgClasses[props.color],
        isVertical.value ? 'left-0 top-0' : 'bottom-0 left-0'
      )
    case 'solid':
      return cn(
        'absolute top-0 left-0 rounded-kun-md',
        kunSolidBgClasses[props.color]
      )
    case 'light':
      return cn('absolute top-0 left-0 rounded-kun-md', softBgByColor[props.color])
    case 'bordered':
      // A sliding outline: transparent fill, colored border. The tabs reserve the
      // same border width (transparent) so nothing shifts when it takes over.
      return cn(
        'absolute top-0 left-0 rounded-kun-md border',
        kunBorderClasses[props.color]
      )
    case 'pills':
      return cn('absolute top-0 left-0 rounded-full', kunSolidBgClasses[props.color])
    default:
      return null
  }
})

const showIndicator = computed(
  () =>
    !!indicatorClasses.value &&
    currentIndex.value >= 0 &&
    Object.keys(indicatorStyle.value).length > 0
)

const indicatorMergedStyle = computed(() => {
  const base = { ...indicatorStyle.value }
  if (!props.disableAnimation) {
    // The indicator slides via `transform` (compositor); only its width changes
    // between tabs (a single tiny element, so transitioning width is fine).
    // Height is constant across same-row tabs — don't transition it.
    base.transition =
      'transform var(--kun-dur-base) var(--ease-kun-standard), width var(--kun-dur-base) var(--ease-kun-standard)'
  }
  return base
})
</script>

<template>
  <div :class="rootClasses">
    <KunScrollEdgeButton
      v-if="showButtons && canScrollLeft"
      side="left"
      :target="scrollRef"
    />

    <div
      ref="scrollRef"
      :class="viewportClasses"
      :style="maskStyle"
      @scroll.passive="onViewportScroll"
    >
      <div ref="listRef" :class="listClasses" :style="listStyle" v-bind="listA11y">
        <div
          v-if="showIndicator"
          aria-hidden="true"
          :class="indicatorClasses!"
          :style="indicatorMergedStyle"
        />

        <component
          :is="tabIs(item)"
          v-for="(item, index) in items"
          :key="item.value"
          :ref="(el: unknown) => setTabRef(el as Element | null, index)"
          v-bind="{ ...tabBindings(item), ...tabA11y(item) }"
          :id="tabIdFor(item.value)"
          :class="tabClasses(item)"
          :style="tabStyle(item)"
          @click="onTabClick($event, item, index)"
          @keydown="onKeydown($event, index)"
        >
          <!-- Custom tab content: read extra fields off `item` (e.g. render a
               KunBadge for unsaved/unread state). The sliding indicator measures
               the button, so wider slot content is tracked automatically.
               Defaults to the icon + label. -->
          <slot name="tab" :item="item" :index="index" :active="isSelected(item)">
            <span
              v-if="item.icon"
              class="inline-flex shrink-0"
              :style="{ fontSize: iconSize }"
            >
              <KunIcon :name="item.icon" />
            </span>
            <span v-if="item.textValue">{{ item.textValue }}</span>
          </slot>
        </component>
      </div>
    </div>

    <KunScrollEdgeButton
      v-if="showButtons && canScrollRight"
      side="right"
      :target="scrollRef"
    />
  </div>
</template>
