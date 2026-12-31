import { onScopeDispose, type Ref } from 'vue'
import { KUN_CHAT_EASE_X, KUN_CHAT_EASE_Y, prefersReducedMotion } from '../utils/chatMotion'

// How a message list's rows move when its messages change: a sent message
// rises out of the composer, others' slide in from their side, a deleted one
// shrinks away, and whatever sits above travels with them. Everything is a
// transform played back from the old place to the new (FLIP); layout has
// already settled when it starts.

/** tweb's send flight: 300 ms, fast across and slower up, so the message
 *  travels an arc. */
const SEND_MS = 300
const ARRIVE_MS = 250
const REMOVE_MS = 200
const REFLOW_MS = 200

export type KunChatRowChange =
  | { type: 'append'; own: boolean; keys: string[] }
  | { type: 'remove' }
  | { type: 'reflow' }

export const useKunChatRowMotion = (options: {
  root: Ref<HTMLElement | null>
  scroller: Ref<HTMLElement | null>
  content: Ref<HTMLElement | null>
  /** Every row element, in order. */
  rows: () => HTMLElement[]
  rowEl: (key: string) => HTMLElement | null
}) => {
  const moving = new Map<HTMLElement, Animation>()
  let before: Map<HTMLElement, number> | null = null
  let ghosts: { copy: HTMLElement; rect: DOMRect; own: boolean }[] = []

  /** An element's place on screen without the motion this is playing on it.
   *  The scroll anchor is read mid-flight too, by a ResizeObserver. */
  const topOf = (el: HTMLElement) => {
    const top = el.getBoundingClientRect().top
    if (!moving.has(el)) return top
    return top - new DOMMatrixReadOnly(getComputedStyle(el).transform).m42
  }

  const play = (el: HTMLElement, frames: Keyframe[], duration: number, easing: string) => {
    moving.get(el)?.cancel()
    const animation = el.animate(frames, { duration, easing })
    moving.set(el, animation)
    const done = () => {
      if (moving.get(el) === animation) moving.delete(el)
    }
    animation.finished.then(done, done)
    return animation
  }

  const active = () =>
    !prefersReducedMotion() &&
    document.visibilityState === 'visible' &&
    typeof Element.prototype.animate === 'function'

  /** Before the DOM changes: where everything near the view is, and a copy of
   *  each row about to go. */
  const capture = (leaving: (key: string) => boolean) => {
    before = null
    ghosts = []
    const view = options.scroller.value?.getBoundingClientRect()
    if (!view || !active()) return
    const near = view.height / 2
    const rows = options.rows()
    let lo = 0
    let hi = rows.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (rows[mid]!.getBoundingClientRect().bottom < view.top - near) lo = mid + 1
      else hi = mid
    }
    before = new Map()
    for (let i = lo; i < rows.length; i++) {
      const el = rows[i]!
      const rect = el.getBoundingClientRect()
      if (rect.top > view.bottom + near) break
      before.set(el, rect.top)
      if (leaving(el.dataset.kunRow!) && rect.bottom > view.top && rect.top < view.bottom) {
        ghosts.push({ copy: el.cloneNode(true) as HTMLElement, rect, own: 'kunOwn' in el.dataset })
      }
    }
    const divider = options.content.value?.querySelector<HTMLElement>('[data-kun-unread]')
    if (divider) before.set(divider, divider.getBoundingClientRect().top)
    const days = options.content.value?.querySelectorAll<HTMLElement>(':scope > section') ?? []
    for (let i = days.length - 1; i >= 0; i--) {
      const pill = days[i]!.firstElementChild as HTMLElement
      const { top, bottom } = pill.getBoundingClientRect()
      if (bottom < view.top - near) break
      if (top < view.bottom + near) before.set(pill, top)
    }
  }

  /** New rows, before anything measures the list. Until its first frame a row
   *  that skips rendering off screen (`content-visibility: auto`) reports its
   *  estimated height, and the distance to travel would be wrong. */
  const settle = (keys: string[]) => {
    if (!before) return
    for (const key of keys) {
      const el = options.rowEl(key)
      if (el) el.style.contentVisibility = 'visible'
    }
  }

  const slide = (duration: number, easing: string) => {
    const places = before
    if (!places) return 0
    for (const el of places.keys()) {
      moving.get(el)?.cancel()
      moving.delete(el)
    }
    const height = options.scroller.value?.clientHeight ?? 0
    const deltas: [HTMLElement, number][] = []
    for (const [el, top] of places) {
      if (!el.isConnected) continue
      const delta = top - el.getBoundingClientRect().top
      if (Math.abs(delta) >= 0.5 && Math.abs(delta) < height) deltas.push([el, delta])
    }
    for (const [el, delta] of deltas) {
      play(el, [{ transform: `translateY(${delta}px)` }, { transform: 'none' }], duration, easing)
    }
    // The rows' own distance: a day pill that has just come loose from the top
    // edge travels less, and the new message ran into the row above it.
    return deltas.filter(([el]) => 'kunRow' in el.dataset).at(-1)?.[1] ?? 0
  }

  const buryGhosts = () => {
    const root = options.root.value
    if (!root || !ghosts.length) return
    const box = root.getBoundingClientRect()
    const view = options.scroller.value!.getBoundingClientRect()
    const layer = document.createElement('div')
    layer.setAttribute('aria-hidden', 'true')
    layer.inert = true
    Object.assign(layer.style, {
      position: 'absolute',
      left: `${view.left - box.left}px`,
      top: `${view.top - box.top}px`,
      width: `${view.width}px`,
      height: `${view.height}px`,
      overflow: 'hidden',
      pointerEvents: 'none',
    })
    root.append(layer)
    for (const { copy, rect, own } of ghosts) {
      copy.removeAttribute('data-kun-row')
      copy.removeAttribute('tabindex')
      Object.assign(copy.style, {
        position: 'absolute',
        left: `${rect.left - view.left}px`,
        top: `${rect.top - view.top}px`,
        width: `${rect.width}px`,
        contentVisibility: 'visible',
        transformOrigin: own ? 'right bottom' : 'left bottom',
        opacity: '0',
      })
      layer.append(copy)
      copy.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: 'scale(0.6)', opacity: 0 },
        ],
        { duration: REMOVE_MS, easing: 'ease-in' }
      )
    }
    setTimeout(() => layer.remove(), REMOVE_MS + 50)
  }

  /** After the DOM changed and the scroll position settled. */
  const run = (change: KunChatRowChange | null) => {
    if (!change || !before) {
      before = null
      ghosts = []
      return
    }
    if (change.type === 'append') {
      const fresh = change.keys.flatMap((key) => options.rowEl(key) ?? [])
      const duration = change.own ? SEND_MS : ARRIVE_MS
      const easing = change.own ? KUN_CHAT_EASE_Y : KUN_CHAT_EASE_X
      const height = fresh.reduce((sum, el) => sum + el.offsetHeight, 0)
      const rise = slide(duration, easing) || height
      for (const el of fresh) {
        const inner = el.querySelector<HTMLElement>('[data-kun-swipe]') ?? (el.firstElementChild as HTMLElement | null)
        const free = el.clientWidth - (el.querySelector<HTMLElement>('.kun-chat-bubble')?.offsetWidth ?? 0)
        const across = change.own ? -Math.min(120, Math.max(0, free - 32)) : -28
        const landed = () => (el.style.contentVisibility = '')
        play(el, [{ transform: `translateY(${rise}px)` }, { transform: 'none' }], duration, easing)
          .finished.then(landed, landed)
        inner?.animate([{ transform: `translateX(${across}px)` }, { transform: 'none' }], {
          duration,
          easing: KUN_CHAT_EASE_X,
        })
        inner?.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: change.own ? 100 : 180,
          easing: 'ease-out',
        })
      }
    } else if (change.type === 'remove') {
      slide(ARRIVE_MS, KUN_CHAT_EASE_X)
      buryGhosts()
    } else {
      slide(REFLOW_MS, KUN_CHAT_EASE_X)
    }
    before = null
    ghosts = []
  }

  onScopeDispose(() => moving.forEach((animation) => animation.cancel()))

  return { capture, settle, run, topOf }
}
