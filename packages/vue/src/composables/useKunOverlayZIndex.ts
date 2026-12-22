// Shared z-index allocator for the CSS-positioned overlays (KunModal,
// KunDrawer) that all live on the same `z-kun-modal` layer.
//
// Without it, several open overlays share one z-index and stacking falls back
// to DOM order — and because each overlay <Teleport>s to <body> at a FIXED
// anchor (its template position, NOT the order it was opened), a newly-opened
// overlay can render *beneath* an older one. On open each overlay instead
// claims the next value above the base, so the most-recently-opened is always
// on top regardless of declaration/DOM order.
//
// The counter is module-scoped — one shared stack for every overlay on the
// page — mirroring useBodyScrollLock's refcount. When the last overlay closes
// it resets to the base so the values can't climb forever.
//
// (KunLightbox renders a native <dialog> in the browser's top layer, so it
// ignores the z-index — but it still claims a slot, or the overlay under it
// stays `isTopmost` and answers the Escape meant for the viewer.)

import { computed, ref } from 'vue'

// Anchor the stack at the `--z-kun-modal` token so a consumer's
// `:root { --z-kun-modal: … }` override still applies; fall back to the
// shipped default when there's no DOM (SSR) or the token is missing.
const FALLBACK_BASE = 9000
const readBase = (): number => {
  if (typeof document === 'undefined') return FALLBACK_BASE
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    '--z-kun-modal'
  )
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) ? parsed : FALLBACK_BASE
}

// A reactive, open-order stack of claim ids (module-scoped — one shared stack
// for the whole page). The last entry is the topmost overlay. `top` is a
// separate monotonic counter for the z-index value so values never collide
// even as lower overlays close mid-stack; it resets when the stack empties.
const stack = ref<number[]>([])
let nextId = 0
let top = 0

// Per-instance: claim() on open, release() on close/unmount. Callers guard the
// calls (see Modal/Drawer) so they stay symmetric across modelValue toggles.
// `isTopmost` lets an overlay gate Escape/backdrop so a stacked Esc only
// dismisses the overlay on top, not every open overlay at once.
export const useKunOverlayZIndex = () => {
  const zIndex = ref<number>()
  const myId = ref<number | null>(null)

  const claim = () => {
    const id = ++nextId
    myId.value = id
    stack.value.push(id)
    zIndex.value = readBase() + ++top
  }

  const release = () => {
    if (myId.value === null) return
    const i = stack.value.indexOf(myId.value)
    if (i >= 0) stack.value.splice(i, 1)
    myId.value = null
    // stack empty → reset so the z-index offsets don't grow unbounded
    if (stack.value.length === 0) top = 0
  }

  const isTopmost = computed(
    () =>
      myId.value !== null && stack.value[stack.value.length - 1] === myId.value
  )

  return { zIndex, claim, release, isTopmost }
}
