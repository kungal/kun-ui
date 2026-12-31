import { onScopeDispose } from 'vue'
import { kunVibrate, prefersReducedMotion } from '../utils/chatMotion'

// Swiping a message left to reply. The finger moves the message directly by
// writing its transform: a reactive offset would render the list on every
// move.
//
// tweb's numbers: 48 px to trigger and 64 at most, a quarter of a trackpad's
// distance, 75 ms without a wheel event for its release. The axis and edge
// guards are telegram-tt's. Past the trigger the message drags behind the
// finger instead of stopping dead.
const TRIGGER = 48
const LIMIT = 24
const AXIS_LOCK = 10
const AXIS_TOLERANCE = 1.5
// Both sides: iOS goes back from the left edge, Android from either.
const EDGE_GUARD = 24
const WHEEL_SCALE = 0.25
const WHEEL_IDLE = 75

const rubber = (distance: number) =>
  distance <= TRIGGER ? distance : TRIGGER + LIMIT * (1 - Math.exp(-(distance - TRIGGER) / 48))

export const useKunChatSwipeReply = (options: {
  canReply: (row: HTMLElement) => boolean
  reply: (row: HTMLElement) => void
}) => {
  let row: HTMLElement | null = null
  let distance = 0
  let armed = false

  const parts = (el: HTMLElement) => ({
    body: el.querySelector<HTMLElement>('[data-kun-swipe]'),
    icon: el.querySelector<HTMLElement>('[data-kun-swipe-icon]'),
  })

  const begin = (el: HTMLElement) => {
    row = el
    distance = 0
    armed = false
    const { body, icon } = parts(el)
    body?.getAnimations().forEach((a) => a.cancel())
    icon?.getAnimations().forEach((a) => a.cancel())
  }

  const move = (to: number) => {
    if (!row) return
    distance = Math.max(0, to)
    const { body, icon } = parts(row)
    const progress = Math.min(1, distance / TRIGGER)
    if (body) body.style.transform = `translateX(${-rubber(distance)}px)`
    if (icon) {
      icon.style.opacity = String(progress)
      icon.style.transform = `translateY(-50%) scale(${0.4 + 0.6 * progress})`
    }
    if (armed !== distance >= TRIGGER) {
      armed = !armed
      if (armed) kunVibrate()
      icon?.toggleAttribute('data-armed', armed)
    }
  }

  // The reply goes out as the message lets go rather than after it has sprung
  // back: iOS raises the keyboard only for a focus() inside the gesture.
  const release = (commit: boolean) => {
    if (!row) return
    const el = row
    const reply = commit && armed
    row = null
    const { body, icon } = parts(el)
    const from = { x: body?.style.transform, icon: icon?.style.transform, opacity: icon?.style.opacity }
    if (body) body.style.transform = ''
    if (icon) {
      icon.style.transform = 'translateY(-50%) scale(0.4)'
      icon.style.opacity = '0'
    }
    if (!prefersReducedMotion() && from.x) {
      body?.animate([{ transform: from.x }, { transform: 'none' }], {
        duration: 320,
        easing: 'cubic-bezier(0.3, 1.35, 0.5, 1)',
      })
      icon?.animate(
        [
          { transform: from.icon, opacity: from.opacity },
          { transform: 'translateY(-50%) scale(0.4)', opacity: 0 },
        ],
        { duration: 180, easing: 'ease-out' }
      )
    }
    icon?.removeAttribute('data-armed')
    if (reply) options.reply(el)
  }

  /** Whether a touch that has moved this far is a swipe, a scroll, or not
   *  decided yet. */
  const axisOf = (dx: number, dy: number): 'swipe' | 'scroll' | null => {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < AXIS_LOCK) return null
    return -dx > Math.abs(dy) * AXIS_TOLERANCE ? 'swipe' : 'scroll'
  }
  const startsAtEdge = (x: number) => x < EDGE_GUARD || x > window.innerWidth - EDGE_GUARD

  let axis: 'x' | 'y' | null = null
  let released = false
  let peak = 0
  let previous = 0
  let slowing = 0
  let idle: ReturnType<typeof setTimeout> | undefined
  const settle = () => {
    if (axis === 'x' && !released) release(true)
    axis = null
    released = false
    peak = previous = slowing = 0
  }

  const scrollsRight = (from: HTMLElement, until: HTMLElement) => {
    for (let el: HTMLElement | null = from; el && el !== until; el = el.parentElement) {
      if (el.scrollWidth - el.clientWidth - el.scrollLeft > 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) {
        return true
      }
    }
    return false
  }

  // A trackpad swipe has no release: it ends when the events stop, or as soon
  // as they read as the momentum after the fingers left. The opposite
  // direction stays the browser's "back".
  const onWheel = (event: WheelEvent, el: HTMLElement | null) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.deltaMode !== 0) return
    clearTimeout(idle)
    idle = setTimeout(settle, WHEEL_IDLE)
    if (!axis) {
      const sideways = event.deltaX > 0 && event.deltaX > Math.abs(event.deltaY)
      if (!sideways || !el || scrollsRight(event.target as HTMLElement, el) || !options.canReply(el)) {
        axis = 'y'
        return
      }
      axis = 'x'
      begin(el)
    }
    if (axis === 'y') return
    event.preventDefault()
    if (released) return
    move(distance + event.deltaX * WHEEL_SCALE)
    const speed = Math.abs(event.deltaX)
    peak = Math.max(peak, speed)
    slowing = speed < previous ? slowing + 1 : speed > previous * 1.2 ? 0 : slowing
    previous = speed
    if (peak >= 12 && slowing >= 8 && speed < peak * 0.7) {
      released = true
      release(true)
    }
  }

  onScopeDispose(() => clearTimeout(idle))

  return { begin, move, release, axisOf, startsAtEdge, onWheel, lockDistance: AXIS_LOCK }
}
