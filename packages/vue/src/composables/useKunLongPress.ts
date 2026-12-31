import { onScopeDispose } from 'vue'
import { kunVibrate } from '../utils/chatMotion'

/** telegram-tt's `LONG_TAP_DURATION_MS`. */
export const KUN_LONG_PRESS_MS = 400
const MOVE_TOLERANCE = 10

// The menu opens under the finger, and the click the browser synthesizes when
// that finger lifts — after holds of up to 2.5 s at least (Chrome 153, CDP
// touch) — landed on the menu's first item and chose it. So the click that
// follows that finger's lift is swallowed, wherever it lands; where no click
// follows, the listener lapses a moment later.
export const swallowNextClick = () => {
  const swallow = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }
  window.addEventListener('click', swallow, { capture: true, once: true })
  setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 400)
}

/**
 * A right click, or a long press on a touch screen, as one gesture. Android
 * answers a long press with a `contextmenu` event of its own, iOS with none.
 */
export const useKunLongPress = (options: {
  onMenu: (event: MouseEvent, target: HTMLElement) => void
  /** Whether the gesture means anything here; otherwise the browser keeps it. */
  enabled: (event: MouseEvent) => boolean
}) => {
  let press: { event: PointerEvent; target: HTMLElement } | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let fired: number | null = null

  const cancel = () => {
    clearTimeout(timer)
    press = null
  }
  const fire = () => {
    if (!press) return
    const { event, target } = press
    cancel()
    fired = event.pointerId
    kunVibrate()
    options.onMenu(event, target)
  }

  onScopeDispose(cancel)

  return {
    pointerdown: (event: PointerEvent) => {
      fired = null
      cancel()
      if (event.pointerType === 'mouse' || !options.enabled(event)) return
      press = { event, target: event.target as HTMLElement }
      timer = setTimeout(fire, KUN_LONG_PRESS_MS)
    },
    pointermove: (event: PointerEvent) => {
      if (press?.event.pointerId !== event.pointerId) return
      const { clientX, clientY } = press.event
      if (Math.hypot(event.clientX - clientX, event.clientY - clientY) > MOVE_TOLERANCE) cancel()
    },
    pointerup: (event: PointerEvent) => {
      cancel()
      if (fired !== event.pointerId) return
      fired = null
      swallowNextClick()
    },
    pointercancel: () => {
      cancel()
      fired = null
    },
    contextmenu: (event: MouseEvent) => {
      if (fired !== null || press) {
        event.preventDefault()
        event.stopPropagation()
        fire()
        return
      }
      if (!options.enabled(event)) return
      event.preventDefault()
      event.stopPropagation()
      options.onMenu(event, event.target as HTMLElement)
    },
  }
}
