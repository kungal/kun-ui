import { computed, onScopeDispose, ref, watch, type Ref } from 'vue'
import { prefersReducedMotion } from '../utils/chatMotion'

const TRANSITION_MS = 200

/**
 * Selection mode of a message list. A row is whole: an album's photos go in
 * and out together. A mouse drag takes every row from where it began to where
 * it is, and gives back the ones it leaves again.
 */
export const useKunChatSelection = (options: {
  selecting: () => boolean
  selected: Ref<number[]>
  /** Row elements in order. */
  rows: () => HTMLElement[]
  /** The seqs a row stands for; empty when it cannot be selected. */
  seqsOf: (key: string) => number[]
}) => {
  // The checkboxes exist only around the mode: mounted a frame before it
  // turns on, so they have something to slide in from, and until they are out.
  const mounted = ref(options.selecting())
  const on = ref(options.selecting())
  let timer: ReturnType<typeof setTimeout> | undefined
  let frame = 0
  watch(options.selecting, (selecting) => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    if (selecting) {
      mounted.value = true
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => (on.value = true))
      })
    } else {
      endDrag()
      on.value = false
      timer = setTimeout(() => (mounted.value = false), prefersReducedMotion() ? 0 : TRANSITION_MS)
    }
  })

  const picked = computed(() => new Set(options.selected.value))
  const isSelected = (seqs: number[]) => seqs.length > 0 && seqs.every((seq) => picked.value.has(seq))

  const apply = (keys: string[], add: boolean, base: ReadonlySet<number>) => {
    const next = new Set(base)
    for (const seq of keys.flatMap(options.seqsOf)) {
      if (add) next.add(seq)
      else next.delete(seq)
    }
    if (next.size === picked.value.size && [...next].every((seq) => picked.value.has(seq))) return
    options.selected.value = [...next].sort((a, b) => a - b)
  }
  const toggle = (key: string) => {
    const seqs = options.seqsOf(key)
    if (seqs.length) apply([key], !isSelected(seqs), picked.value)
  }

  let drag: {
    id: number
    start: string
    last: string
    add: boolean
    base: ReadonlySet<number>
    moved: boolean
  } | null = null
  const keyAt = (event: PointerEvent) =>
    document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>('[data-kun-row]')?.dataset.kunRow

  const onDragMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return
    const key = keyAt(event)
    if (!key || key === drag.last) return
    drag.last = key
    drag.moved = true
    const keys = options.rows().map((el) => el.dataset.kunRow!)
    const [a, b] = [keys.indexOf(drag.start), keys.indexOf(key)].sort((x, y) => x - y) as [number, number]
    if (a >= 0) apply(keys.slice(a, b + 1), drag.add, drag.base)
  }
  let suppressClick = false
  const endDrag = () => {
    if (!drag) return
    suppressClick = drag.moved
    drag = null
    window.removeEventListener('pointermove', onDragMove)
    window.removeEventListener('pointerup', endDrag)
    window.removeEventListener('pointercancel', endDrag)
    // A press on one row and a release on another makes no click there, but
    // one on their common ancestor may follow within the same task.
    setTimeout(() => (suppressClick = false), 0)
  }
  const startDrag = (event: PointerEvent, key: string) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    const seqs = options.seqsOf(key)
    if (!seqs.length) return
    drag = {
      id: event.pointerId,
      start: key,
      last: key,
      add: !isSelected(seqs),
      base: picked.value,
      moved: false,
    }
    window.addEventListener('pointermove', onDragMove)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)
  }

  onScopeDispose(() => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    endDrag()
  })

  return { mounted, on, isSelected, toggle, startDrag, dragged: () => suppressClick }
}
