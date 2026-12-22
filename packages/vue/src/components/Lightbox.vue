<script setup lang="ts">
import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import { useElementSize } from '@vueuse/core'
import { thumbHashToApproximateAspectRatio, thumbHashToDataURL } from 'thumbhash'
import { useBodyScrollLock } from '../composables/useBodyScrollLock'
import { useKunOverlayZIndex } from '../composables/useKunOverlayZIndex'
import { wheelDeltaPx } from '../utils/wheelDeltaPx'
import { hasModifierKey } from '../utils/hasModifierKey'
import KunButton from './Button.vue'
import KunIcon from './Icon.vue'
import { useKunLocale } from '../locale/useKunLocale'
import type { KunLightboxImage, KunLightboxProps } from './types'

// Modern <dialog>-based image viewer (focus trap / ESC / inert / ::backdrop
// from the browser; we own scroll-lock, ←/→ nav, backdrop-click close, and
// the viewer mechanics: wheel zoom, drag/pan, pinch, swipe, double-tap zoom,
// rotate, download). No Nuxt coupling — explicit imports only.
//
// This is the ONE component that uses `showModal()`, and it pays the price the
// rest of the library avoids by teleporting to <body> instead: everything
// outside a top-layer subtree is inert. Observed in Chrome 152 — open this
// viewer, then Ctrl+K for KunCommandPalette: the palette renders but
// `document.activeElement` stays BODY, so neither its Escape handler nor the
// dialog's fires, both stay open and the body scroll lock is never released
// (a backdrop click still recovers). Any overlay opened ON TOP of an open
// Lightbox is dead the same way. Not fixed — the fix is either to stop using
// the top layer here or to route close requests centrally. What the other
// overlays do instead is NAME it: see utils/warnTopLayerConflict.
defineOptions({ name: 'KunLightbox' })

const { t } = useKunLocale()

const props = defineProps<KunLightboxProps>()

const emit = defineEmits<{
  'update:isOpen': [value: boolean]
  /** A veiled image was revealed; `index` is its position in `images`. */
  reveal: [index: number]
}>()

defineSlots<{
  /** Drawn over a veiled image, above its thumbhash. Call `reveal` to load
   *  and show the picture. Defaults to a "Show image" button. */
  veil?(props: { index: number; image: KunLightboxImage; reveal: () => void }): unknown
}>()

const MIN_SCALE = 1
const MAX_SCALE = 5
const SWIPE_THRESHOLD = 50
const ZOOM_STEP = 0.5
// Pointer travel (px) past which a press is treated as a drag, not a click —
// so the click that ends a pan/swipe doesn't dismiss the viewer.
const DRAG_MOVE_PX = 6

const currentIndex = ref(props.initialIndex || 0)
const scale = ref(1)
const isPinching = ref(false)
let lastTapTime = 0
let lastTapX = 0
let lastTapY = 0
const DOUBLE_TAP_MS = 300
const DOUBLE_TAP_PX = 30
// Rotation kept unbounded so CSS transitions take the short path; snapped to
// the nearest 360-multiple on reset.
const rotation = ref(0)
const position = reactive({ x: 0, y: 0 })
const isDragging = ref(false)
// Whether the active press has travelled past DRAG_MOVE_PX; gates backdrop close.
const pointerMoved = ref(false)
const dragStart = reactive({ x: 0, y: 0 })
const lastTouch = reactive({ x: 0, y: 0 })
const lastTouchDistance = ref(0)
const dragStartTime = ref(0)
const initialDragPosition = reactive({ x: 0, y: 0 })

const slideDir = ref<'slide-next' | 'slide-prev'>('slide-next')

const dialogRef = ref<HTMLDialogElement | null>(null)
const imageRef = ref<HTMLImageElement | null>(null)
const containerRef = ref<HTMLElement | null>(null)
const thumbsRef = ref<HTMLElement | null>(null)

const currentImage = computed(() => props.images[currentIndex.value]?.src || '')
const currentAlt = computed(() => props.images[currentIndex.value]?.alt || '')

interface Placeholder {
  url: string
  ratio: number
  maxWidth?: number
}

const decodePlaceholder = (img: KunLightboxImage): Placeholder | null => {
  if (!img.thumbhash) return null
  try {
    const bytes = Uint8Array.from(atob(img.thumbhash), (c) => c.charCodeAt(0))
    const sized = !!img.width && !!img.height && img.width > 0 && img.height > 0
    return {
      url: thumbHashToDataURL(bytes),
      ratio: sized ? img.width! / img.height! : thumbHashToApproximateAspectRatio(bytes),
      maxWidth: sized ? img.width : undefined,
    }
  } catch {
    return null
  }
}

const placeholders = computed(() => props.images.map(decodePlaceholder))

// A thumbnail is as tall as the strip and as wide as its picture, so it shows
// the picture's shape. The ratio is fixed before anything loads, so the strip
// never shifts as thumbnails arrive; a panorama is held to 2:1.
const THUMB_RATIO_MIN = 0.5
const THUMB_RATIO_MAX = 2
const thumbRatio = (i: number) => {
  const img = props.images[i]
  const sized = !!img?.width && !!img?.height && img.width > 0 && img.height > 0
  const ratio = sized ? img!.width! / img!.height! : (placeholders.value[i]?.ratio ?? 1)
  return Math.min(THUMB_RATIO_MAX, Math.max(THUMB_RATIO_MIN, ratio))
}
const currentPlaceholder = computed(() => placeholders.value[currentIndex.value] ?? null)

// The image is `max-h-[90%] max-w-[90%]` of the slide, so the placeholder
// takes the same box: contain-fit, never past the intrinsic width.
const placeholderFrame = (p: Placeholder) => ({
  width: p.maxWidth
    ? `min(90cqw, calc(90cqh * ${p.ratio}), ${p.maxWidth}px)`
    : `min(90cqw, calc(90cqh * ${p.ratio}))`,
  aspectRatio: `${p.ratio}`,
  backgroundImage: `url("${p.url}")`,
  backgroundSize: '100% 100%',
})

const loadedSrcs = reactive(new Set<string>())
const onImageLoad = (src: string) => {
  loadedSrcs.add(src)
}

const revealed = reactive(new Set<number>())
const isVeiled = (i: number) => !!props.images[i]?.veiled && !revealed.has(i)
const currentVeiled = computed(() => isVeiled(currentIndex.value))
const reveal = (i: number) => {
  if (!isVeiled(i)) return
  revealed.add(i)
  emit('reveal', i)
}

const transformStyle = computed(() => ({
  transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${scale.value}) rotate(${rotation.value}deg)`,
  transition:
    isDragging.value || isPinching.value ? 'none' : 'transform 0.3s ease-out',
}))

const resetTransform = () => {
  rotation.value = Math.round(rotation.value / 360) * 360
  scale.value = MIN_SCALE
  position.x = 0
  position.y = 0
}

const zoomIn = () => {
  if (currentVeiled.value) return
  const next = Math.min(MAX_SCALE, scale.value + ZOOM_STEP)
  if (next === scale.value) return
  scale.value = next
  const c = constrainPosition(position.x, position.y)
  position.x = c.x
  position.y = c.y
}
const zoomOut = () => {
  if (currentVeiled.value) return
  const next = Math.max(MIN_SCALE, scale.value - ZOOM_STEP)
  if (next === scale.value) return
  scale.value = next
  const c = constrainPosition(position.x, position.y)
  position.x = c.x
  position.y = c.y
}

const rotateRight = () => {
  if (currentVeiled.value) return
  rotation.value += 90
}
const rotateLeft = () => {
  if (currentVeiled.value) return
  rotation.value -= 90
}

const withViewTransition = (mutate: () => void) => {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => unknown
  }
  if (typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(mutate)
  } else {
    mutate()
  }
}

const { lock, unlock } = useBodyScrollLock()
let locked = false

// The top layer needs no z-index, but it does need the stack slot: without one
// a KunDrawer / KunModal underneath still read itself as topmost, and one Escape
// closed the viewer and the drawer together. Released on the dialog's `close`
// event, not when `isOpen` flips: the browser closes the dialog after the
// keydown has been dispatched, and the view transition defers `dlg.close()`.
const { claim, release } = useKunOverlayZIndex()
let claimed = false
const applyStack = (shouldClaim: boolean) => {
  if (shouldClaim && !claimed) {
    claim()
    claimed = true
  } else if (!shouldClaim && claimed) {
    release()
    claimed = false
  }
}

watch(
  () => props.isOpen,
  (open) => {
    const dlg = dialogRef.value
    if (!dlg) return
    if (open && !dlg.open) {
      resetTransform()
      revealed.clear()
      applyStack(true)
      withViewTransition(() => dlg.showModal())
      if (!locked) {
        lock()
        locked = true
      }
    } else if (!open && dlg.open) {
      withViewTransition(() => dlg.close())
      if (locked) {
        unlock()
        locked = false
      }
    }
  },
  { flush: 'post' }
)

watch(
  () => props.initialIndex,
  () => {
    currentIndex.value = props.initialIndex || 0
    resetTransform()
  }
)

const onDialogClose = () => {
  applyStack(false)
  if (props.isOpen) {
    emit('update:isOpen', false)
    resetTransform()
  }
  if (locked) {
    unlock()
    locked = false
  }
}

const onDialogClick = (e: MouseEvent) => {
  if (e.target === dialogRef.value) {
    emit('update:isOpen', false)
  }
}

// Click the dark area around the image to dismiss. The image and every control
// carry @click.stop, so a click that reaches here is on the backdrop. A click
// that is the tail of a drag / pan / swipe (pointerMoved) must not close.
const onBackdropClick = () => {
  if (pointerMoved.value) return
  emit('update:isOpen', false)
}

const next = () => {
  slideDir.value = 'slide-next'
  resetTransform()
  currentIndex.value = (currentIndex.value + 1) % props.images.length
}

const prev = () => {
  slideDir.value = 'slide-prev'
  resetTransform()
  currentIndex.value =
    (currentIndex.value - 1 + props.images.length) % props.images.length
}

const getBounds = () => {
  if (!imageRef.value || !containerRef.value) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0 }
  }
  const container = containerRef.value.getBoundingClientRect()
  const image = imageRef.value.getBoundingClientRect()
  const scaledWidth = image.width * scale.value
  const scaledHeight = image.height * scale.value
  const maxX = Math.max(0, (scaledWidth - container.width) / 2)
  const maxY = Math.max(0, (scaledHeight - container.height) / 2)
  return { minX: -maxX, maxX, minY: -maxY, maxY }
}

const constrainPosition = (x: number, y: number) => {
  if (scale.value <= 1) return { x: 0, y: 0 }
  const b = getBounds()
  return {
    x: Math.min(Math.max(x, b.minX), b.maxX),
    y: Math.min(Math.max(y, b.minY), b.maxY),
  }
}

const handleWheel = (e: WheelEvent) => {
  e.preventDefault()
  if (currentVeiled.value) return
  const delta = -e.deltaY
  const zoomFactor = 0.2
  const newScale = scale.value + (delta > 0 ? zoomFactor : -zoomFactor)
  const clampedScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale))

  if (clampedScale !== scale.value) {
    const rect = containerRef.value?.getBoundingClientRect()
    if (!rect) return
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const scaleChange = clampedScale / scale.value
    const newPosition = {
      x: mouseX - (mouseX - position.x) * scaleChange,
      y: mouseY - (mouseY - position.y) * scaleChange,
    }
    const constrained = constrainPosition(newPosition.x, newPosition.y)
    position.x = constrained.x
    position.y = constrained.y
    scale.value = clampedScale
  }
}

const startDrag = (e: MouseEvent | TouchEvent) => {
  isDragging.value = true
  pointerMoved.value = false
  dragStartTime.value = Date.now()
  const point = 'touches' in e ? e.touches[0] : e
  dragStart.x = point!.clientX - position.x
  dragStart.y = point!.clientY - position.y
  initialDragPosition.x = point!.clientX
  initialDragPosition.y = point!.clientY
}

const onDrag = (e: MouseEvent | TouchEvent) => {
  if (!isDragging.value) return
  const point = 'touches' in e ? e.touches[0] : e
  if (
    Math.abs(point!.clientX - initialDragPosition.x) > DRAG_MOVE_PX ||
    Math.abs(point!.clientY - initialDragPosition.y) > DRAG_MOVE_PX
  ) {
    pointerMoved.value = true
  }
  if (scale.value <= 1) {
    position.x = point!.clientX - initialDragPosition.x
    return
  }
  const newPosition = {
    x: point!.clientX - dragStart.x,
    y: point!.clientY - dragStart.y,
  }
  const constrained = constrainPosition(newPosition.x, newPosition.y)
  position.x = constrained.x
  position.y = constrained.y
}

const stopDrag = (e: MouseEvent | TouchEvent) => {
  if (!isDragging.value) return
  const point =
    'touches' in e ? (e as TouchEvent).changedTouches[0] : (e as MouseEvent)
  const deltaX = point!.clientX - initialDragPosition.x
  const deltaTime = Date.now() - dragStartTime.value
  const velocity = Math.abs(deltaX) / deltaTime

  if (scale.value <= 1 && Math.abs(deltaX) > SWIPE_THRESHOLD && velocity > 0.2) {
    if (deltaX > 0) prev()
    else next()
    position.x = 0
    position.y = 0
  }
  isDragging.value = false
}

const handleDoubleClickAt = (clientX: number, clientY: number) => {
  if (currentVeiled.value) return
  const rect = containerRef.value?.getBoundingClientRect()
  if (!rect) return
  if (scale.value > MIN_SCALE) {
    resetTransform()
    return
  }
  const px = clientX - rect.left
  const py = clientY - rect.top
  scale.value = 2
  const constrained = constrainPosition(px - rect.width / 2, py - rect.height / 2)
  position.x = constrained.x
  position.y = constrained.y
}

// Touch devices replay a tap as synthesized mouse events (mousedown / mousemove
// / mouseup / click / dblclick) once the touch sequence ends. Our own touch
// handlers have already acted on that gesture, so letting the synthesized pair
// through runs everything twice — a double-tap would zoom in via onTouchEnd and
// then immediately zoom back out via the synthesized dblclick. Mouse handlers
// therefore ignore anything that arrives in the wake of a touch.
const GHOST_MOUSE_MS = 700
let lastTouchTime = 0
const isGhostMouseEvent = () => Date.now() - lastTouchTime < GHOST_MOUSE_MS

const handleDoubleClick = (e: MouseEvent) => {
  if (isGhostMouseEvent()) return
  handleDoubleClickAt(e.clientX, e.clientY)
}

const onMouseDown = (e: MouseEvent) => {
  if (isGhostMouseEvent()) return
  startDrag(e)
}

const onMouseMove = (e: MouseEvent) => {
  if (isGhostMouseEvent()) return
  onDrag(e)
}

const onMouseUp = (e: MouseEvent) => {
  if (isGhostMouseEvent()) return
  stopDrag(e)
}

const handleTouchStart = (e: TouchEvent) => {
  lastTouchTime = Date.now()
  if (e.touches.length >= 2) {
    isDragging.value = false
    isPinching.value = true
    const [t1, t2] = [e.touches[0]!, e.touches[1]!]
    lastTouchDistance.value = Math.hypot(
      t2.clientX - t1.clientX,
      t2.clientY - t1.clientY
    )
    lastTouch.x = (t1.clientX + t2.clientX) / 2
    lastTouch.y = (t1.clientY + t2.clientY) / 2
  } else if (e.touches.length === 1 && !isPinching.value) {
    startDrag(e)
  }
}

const handleTouchMove = (e: TouchEvent) => {
  lastTouchTime = Date.now()
  if (e.touches.length >= 2 && isPinching.value) {
    if (currentVeiled.value) return
    const [t1, t2] = [e.touches[0]!, e.touches[1]!]
    const currentDistance = Math.hypot(
      t2.clientX - t1.clientX,
      t2.clientY - t1.clientY
    )
    const centerX = (t1.clientX + t2.clientX) / 2
    const centerY = (t1.clientY + t2.clientY) / 2
    const distRatio = currentDistance / (lastTouchDistance.value || 1)
    const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale.value * distRatio))

    const rect = containerRef.value?.getBoundingClientRect()
    if (rect) {
      const ax = centerX - rect.left - rect.width / 2
      const ay = centerY - rect.top - rect.height / 2
      const sc = newScale / scale.value
      const zoomedX = ax - (ax - position.x) * sc
      const zoomedY = ay - (ay - position.y) * sc
      const dx = centerX - lastTouch.x
      const dy = centerY - lastTouch.y
      const constrained = constrainPosition(zoomedX + dx, zoomedY + dy)
      position.x = constrained.x
      position.y = constrained.y
    }
    scale.value = newScale
    lastTouchDistance.value = currentDistance
    lastTouch.x = centerX
    lastTouch.y = centerY
  } else if (e.touches.length === 1 && isDragging.value) {
    onDrag(e)
  }
}

const onTouchEnd = (e: TouchEvent) => {
  lastTouchTime = Date.now()
  if (isPinching.value) {
    if (e.touches.length >= 2) return
    isPinching.value = false
    if (e.touches.length === 1) {
      const point = e.touches[0]!
      isDragging.value = true
      dragStartTime.value = Date.now()
      dragStart.x = point.clientX - position.x
      dragStart.y = point.clientY - position.y
      initialDragPosition.x = point.clientX
      initialDragPosition.y = point.clientY
    }
    return
  }

  stopDrag(e)

  if (e.touches.length !== 0) return
  const t = e.changedTouches[0]
  if (!t) return
  const movedDuringTap =
    Math.abs(t.clientX - initialDragPosition.x) > DOUBLE_TAP_PX ||
    Math.abs(t.clientY - initialDragPosition.y) > DOUBLE_TAP_PX
  if (movedDuringTap) {
    lastTapTime = 0
    return
  }
  const now = Date.now()
  if (
    now - lastTapTime < DOUBLE_TAP_MS &&
    Math.abs(t.clientX - lastTapX) < DOUBLE_TAP_PX &&
    Math.abs(t.clientY - lastTapY) < DOUBLE_TAP_PX
  ) {
    handleDoubleClickAt(t.clientX, t.clientY)
    lastTapTime = 0
  } else {
    lastTapTime = now
    lastTapX = t.clientX
    lastTapY = t.clientY
  }
}

// Image download with CORS-aware fallback (open in new tab when blocked).
const downloadImage = async () => {
  const url = currentImage.value
  if (!url || currentVeiled.value) return
  const filename = url.split('/').pop() || 'image'

  try {
    const response = await fetch(url, { mode: 'cors' })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const blob = await response.blob()
    const objectUrl = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(objectUrl)
  } catch (error) {
    console.warn(
      '[KunLightbox] direct download blocked (likely CORS), opening in new tab',
      error
    )
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

const goToIndex = (i: number) => {
  if (i === currentIndex.value || i < 0 || i >= props.images.length) return
  slideDir.value = i > currentIndex.value ? 'slide-next' : 'slide-prev'
  resetTransform()
  currentIndex.value = i
}

// The strip is a plain overflow-x scroller, so touch already pans it; what has
// to be added is the mouse wheel and keeping the active thumbnail on screen.
const { width: thumbsWidth } = useElementSize(thumbsRef)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Centred rather than scrolled-just-into-view (what KunTab does): in a viewer
// the strip is a filmstrip, so the active frame sits in the middle and the
// neighbours in both directions stay visible. lightGallery's default
// `currentPagerPosition: 'middle'` is the same call. The browser clamps at
// both ends, so no manual bounds.
const centerActiveThumb = (behavior: ScrollBehavior) => {
  const strip = thumbsRef.value
  const thumb = strip?.children[currentIndex.value] as HTMLElement | undefined
  if (!strip || !thumb) return
  // From the rects, not offsetLeft: the strip is not positioned, so it is not
  // the thumbnails' offsetParent — offsetLeft is measured from the bottom bar
  // and centres nothing.
  const stripRect = strip.getBoundingClientRect()
  const thumbRect = thumb.getBoundingClientRect()
  strip.scrollTo({
    left:
      strip.scrollLeft +
      (thumbRect.left - stripRect.left) -
      (stripRect.width - thumbRect.width) / 2,
    behavior,
  })
}

// A <dialog> is display:none until showModal(), and showModal() itself can be
// deferred by the view transition — so there is no tick after `isOpen` flips at
// which the strip is reliably measurable. The ResizeObserver is: it fires
// exactly when the strip first gets a box, and again on rotate / resize.
watch(thumbsWidth, (w) => {
  if (w > 0) centerActiveThumb('auto')
})

watch(
  currentIndex,
  () => centerActiveThumb(prefersReducedMotion() ? 'auto' : 'smooth'),
  { flush: 'post' }
)

const onThumbsWheel = (e: WheelEvent) => {
  const strip = thumbsRef.value
  if (!strip) return
  const max = strip.scrollWidth - strip.clientWidth
  // Nothing to scroll → leave the wheel to whatever is behind.
  if (max <= 0) return
  const delta = wheelDeltaPx(e, strip.clientWidth)
  if (!delta) return
  const from = strip.scrollLeft
  if ((delta < 0 && from <= 0) || (delta > 0 && from >= max - 1)) return
  strip.scrollLeft = from + delta
  // Only now, because we actually consumed it.
  e.preventDefault()
}

const zoomPercent = computed(() => Math.round(scale.value * 100))

const onDialogKeydown = (e: KeyboardEvent) => {
  // Alt+ArrowLeft is the browser's Back; paging on it swallowed the shortcut.
  if (hasModifierKey(e)) return
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    prev()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    next()
  }
}

onUnmounted(() => {
  if (locked) unlock()
  applyStack(false)
})
</script>

<template>
  <dialog
    ref="dialogRef"
    :aria-label="t('lightbox.label')"
    class="kun-lightbox-dialog bg-transparent text-foreground p-0 m-0 max-w-none max-h-none w-screen h-screen overflow-hidden backdrop:bg-default-800/80"
    @close="onDialogClose"
    @click="onDialogClick"
    @keydown="onDialogKeydown"
  >
    <div v-if="isOpen" class="relative flex h-full w-full items-center justify-center">
      <div
        ref="containerRef"
        class="kun-lightbox-stage relative flex h-full w-full touch-none items-center justify-center overflow-hidden"
        @click="onBackdropClick"
        @wheel.prevent="handleWheel"
        @mousedown="onMouseDown"
        @mousemove="onMouseMove"
        @mouseup="onMouseUp"
        @mouseleave="onMouseUp"
        @touchstart.passive="handleTouchStart"
        @touchmove.passive="handleTouchMove"
        @touchend="onTouchEnd"
        @touchcancel="onTouchEnd"
        @dblclick="handleDoubleClick"
      >
        <Transition :name="slideDir">
          <div
            :key="currentIndex"
            class="kun-lightbox-slide absolute inset-0 flex items-center justify-center"
            style="container-type: size"
          >
            <!-- A veiled image renders no <img> at all: the src must not be
                 requested until the reader asks for it. -->
            <img
              v-if="!currentVeiled"
              ref="imageRef"
              :src="currentImage"
              :alt="currentAlt"
              class="kun-lightbox-image max-h-[90%] max-w-[90%] will-change-transform"
              :class="currentPlaceholder && !loadedSrcs.has(currentImage) && 'opacity-0'"
              :style="transformStyle"
              draggable="false"
              @load="onImageLoad(currentImage)"
              @click.stop
            />
            <div
              v-if="currentPlaceholder && (currentVeiled || !loadedSrcs.has(currentImage))"
              class="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <!-- Takes clicks like the image it stands in for: a click on
                   a veiled preview closed the viewer. -->
              <div
                class="pointer-events-auto"
                :style="[placeholderFrame(currentPlaceholder), transformStyle]"
                @click.stop
              />
            </div>
            <div
              v-if="currentVeiled"
              class="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div
                class="pointer-events-auto"
                @click.stop
                @mousedown.stop
                @touchstart.stop
                @dblclick.stop
              >
                <slot
                  name="veil"
                  :index="currentIndex"
                  :image="images[currentIndex]!"
                  :reveal="() => reveal(currentIndex)"
                >
                  <KunButton
                    color="default"
                    variant="light"
                    size="lg"
                    rounded="lg"
                    class-name="bg-black/70 backdrop-blur-md border border-white/10 shadow-lg text-white"
                    @click="reveal(currentIndex)"
                  >
                    <KunIcon name="lucide:eye" class="text-white" />
                    {{ t('lightbox.reveal') }}
                  </KunButton>
                </slot>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <div
        v-if="images.length > 1"
        class="absolute top-4 left-4 z-50 rounded-lg border border-white/10 bg-black/70 px-3 py-1.5 text-sm font-medium text-white shadow-lg backdrop-blur-md"
        aria-live="polite"
      >
        {{ currentIndex + 1 }} / {{ images.length }}
      </div>

      <KunButton
        :is-icon-only="true"
        color="default"
        variant="light"
        size="lg"
        rounded="lg"
        :aria-label="t('lightbox.close')"
        class-name="absolute top-4 right-4 z-50 bg-black/70 backdrop-blur-md border border-white/10 shadow-lg"
        @click.stop="emit('update:isOpen', false)"
      >
        <KunIcon name="lucide:x" class="text-white" />
      </KunButton>

      <template v-if="images.length > 1">
        <KunButton
          :is-icon-only="true"
          color="default"
          variant="light"
          size="xl"
          rounded="lg"
          :aria-label="t('lightbox.prev')"
          class-name="absolute left-4 top-1/2 z-50 hidden -translate-y-1/2 bg-black/70 backdrop-blur-md border border-white/10 shadow-lg md:flex"
          @click.stop="prev"
        >
          <KunIcon name="lucide:chevron-left" class="text-white" />
        </KunButton>
        <KunButton
          :is-icon-only="true"
          color="default"
          variant="light"
          size="xl"
          rounded="lg"
          :aria-label="t('lightbox.next')"
          class-name="absolute right-4 top-1/2 z-50 hidden -translate-y-1/2 bg-black/70 backdrop-blur-md border border-white/10 shadow-lg md:flex"
          @click.stop="next"
        >
          <KunIcon name="lucide:chevron-right" class="text-white" />
        </KunButton>
      </template>

      <div
        class="pointer-events-none absolute right-0 bottom-6 left-0 z-50 flex flex-col items-center gap-2"
      >
        <div
          v-if="images.length > 1"
          ref="thumbsRef"
          class="kun-lightbox-thumbs pointer-events-auto flex max-w-[92vw] items-center gap-1 overflow-x-auto rounded-xl border border-white/10 bg-black/70 p-1.5 shadow-lg backdrop-blur-md md:max-w-[80vw] md:gap-1.5 md:p-2"
          @wheel="onThumbsWheel"
        >
          <button
            v-for="(img, i) in images"
            :key="`thumb-${i}`"
            type="button"
            :aria-label="t('lightbox.goto', { index: i + 1 })"
            :aria-current="i === currentIndex"
            class="shrink-0 overflow-hidden rounded-md border-2 transition-all"
            :class="
              i === currentIndex
                ? 'border-primary-500 opacity-100'
                : 'border-transparent opacity-60 hover:opacity-100'
            "
            @click.stop="goToIndex(i)"
          >
            <!-- KunLightboxImage carries no separate thumbnail URL, so every
                 thumb is the full-size original. `lazy` is what keeps a long
                 gallery from fetching all of them to fill the strip: measured
                 in Chrome 151, a 100-image strip fetches 26 on open. -->
            <img
              v-if="!isVeiled(i)"
              :src="img.src"
              :alt="img.alt ?? ''"
              class="block h-12 object-cover md:h-14"
              :style="{
                aspectRatio: `${thumbRatio(i)}`,
                ...(placeholders[i]
                  ? { backgroundImage: `url(&quot;${placeholders[i]!.url}&quot;)`, backgroundSize: 'cover' }
                  : {}),
              }"
              draggable="false"
              loading="lazy"
              decoding="async"
            />
            <img
              v-else-if="placeholders[i]"
              :src="placeholders[i]!.url"
              :alt="img.alt ?? ''"
              class="block h-12 object-cover md:h-14"
              :style="{ aspectRatio: `${thumbRatio(i)}` }"
              draggable="false"
            />
            <span
              v-else
              class="block h-12 bg-white/10 md:h-14"
              :style="{ aspectRatio: `${thumbRatio(i)}` }"
            />
          </button>
        </div>

        <div
          class="kun-lightbox-toolbar pointer-events-auto flex items-center gap-1 rounded-full border border-white/10 bg-black/70 px-2 py-1.5 shadow-lg backdrop-blur-md"
          @click.stop
        >
          <KunButton :is-icon-only="true" color="default" variant="light" size="lg" rounded="full" :aria-label="t('lightbox.zoomOut')" :disabled="currentVeiled" @click="zoomOut">
            <KunIcon name="lucide:zoom-out" class="text-white" />
          </KunButton>
          <span class="min-w-[3.5rem] text-center text-sm font-medium tabular-nums text-white" aria-live="polite">
            {{ zoomPercent }}%
          </span>
          <KunButton :is-icon-only="true" color="default" variant="light" size="lg" rounded="full" :aria-label="t('lightbox.zoomIn')" :disabled="currentVeiled" @click="zoomIn">
            <KunIcon name="lucide:zoom-in" class="text-white" />
          </KunButton>
          <span class="mx-1 h-5 w-px bg-default-200/30" aria-hidden="true" />
          <KunButton :is-icon-only="true" color="default" variant="light" size="lg" rounded="full" :aria-label="t('lightbox.rotateLeft')" :disabled="currentVeiled" @click="rotateLeft">
            <KunIcon name="lucide:rotate-ccw" class="text-white" />
          </KunButton>
          <KunButton :is-icon-only="true" color="default" variant="light" size="lg" rounded="full" :aria-label="t('lightbox.rotateRight')" :disabled="currentVeiled" @click="rotateRight">
            <KunIcon name="lucide:rotate-cw" class="text-white" />
          </KunButton>
          <span class="mx-1 h-5 w-px bg-default-200/30" aria-hidden="true" />
          <KunButton :is-icon-only="true" color="default" variant="light" size="lg" rounded="full" :aria-label="t('lightbox.reset')" :disabled="currentVeiled" @click="resetTransform">
            <KunIcon name="lucide:refresh-ccw" class="text-white" />
          </KunButton>
          <KunButton :is-icon-only="true" color="default" variant="light" size="lg" rounded="full" :aria-label="t('lightbox.download')" :disabled="currentVeiled" @click="downloadImage">
            <KunIcon name="lucide:download" class="text-white" />
          </KunButton>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.kun-lightbox-image {
  view-transition-name: kun-lightbox-image;
}

.kun-lightbox-thumbs {
  /* Horizontal overscroll is the browser's back gesture on Chrome Android and
     Safari — dragging the strip past its last thumbnail must not navigate away
     from the page the viewer was opened from. */
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}

.kun-lightbox-thumbs::-webkit-scrollbar {
  display: none;
}

.kun-lightbox-dialog::backdrop {
  background: rgba(31, 41, 55, 0.8);
  backdrop-filter: blur(2px);
}

.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition:
    transform 0.35s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-next-enter-from {
  transform: translateX(100%);
  opacity: 0;
}
.slide-next-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}

.slide-prev-enter-from {
  transform: translateX(-100%);
  opacity: 0;
}
.slide-prev-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
