import type { KunChatReactionOption } from '@kungal/ui-core'

// Motion the KunChat* components share. The numbers are read off the two
// Telegram web clients: tweb's `CURVE_X` / `CURVE_Y`, along which a sent
// message leaves the composer in 300 ms, and its `--btn-corner-transition`.
export const KUN_CHAT_EASE_X = 'cubic-bezier(0.23, 1, 0.32, 1)'
export const KUN_CHAT_EASE_Y = 'cubic-bezier(0.2, 0.01, 0.28, 0.91)'
export const KUN_CHAT_EASE_SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A tick of the phone's motor. Chrome refuses it, with a console warning,
 *  until the page has been tapped once. */
export const kunVibrate = (ms = 10) => {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
  navigator.vibrate(ms)
}

const glyph = (option: KunChatReactionOption | undefined, fallback: string, size: number, animated: boolean) => {
  const url = animated ? (option?.image_url ?? option?.still_url) : (option?.still_url ?? option?.image_url)
  const el = document.createElement(url ? 'img' : 'span')
  if (el instanceof HTMLImageElement) {
    el.src = url!
    el.alt = ''
  } else {
    el.textContent = option?.emoji ?? fallback
  }
  Object.assign(el.style, {
    position: 'absolute',
    left: `${-size / 2}px`,
    top: `${-size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    objectFit: 'contain',
    fontSize: `${size * 0.8}px`,
    lineHeight: `${size}px`,
    textAlign: 'center',
  })
  return el
}

const PARTICLES = 7

/**
 * The viewer's own reaction landing on its chip: the emoji plays once,
 * enlarged, and throws a few small copies of itself. On `<body>`, because the
 * message's row clips what it paints (`content-visibility`).
 */
export const playKunChatReactionEffect = (
  target: HTMLElement,
  option: KunChatReactionOption | undefined,
  fallback: string
) => {
  if (prefersReducedMotion() || typeof target.animate !== 'function') return
  // Not the box's width: the chip is still scaling up from nothing.
  const size = target.offsetWidth
  const box = target.getBoundingClientRect()
  if (!size || box.bottom < 0 || box.top > window.innerHeight) return
  const stage = document.createElement('div')
  stage.setAttribute('aria-hidden', 'true')
  stage.dataset.kunChatEffect = ''
  Object.assign(stage.style, {
    position: 'fixed',
    left: '0',
    top: '0',
    zIndex: 'var(--z-kun-popover, 9300)',
    pointerEvents: 'none',
  })

  // It rides along: the message is moving to make room for its chips, and the
  // reader may scroll.
  let frame = 0
  const follow = () => {
    const { left, top, width, height } = target.getBoundingClientRect()
    stage.style.transform = `translate(${left + width / 2}px, ${top + height / 2}px)`
    frame = requestAnimationFrame(follow)
  }
  follow()

  for (let i = 0; i < PARTICLES; i++) {
    const particle = glyph(option, fallback, size * 0.7, false)
    // Up and out, as a small fountain: the lower fifth of the circle stays empty.
    const angle = -Math.PI / 2 + ((i / (PARTICLES - 1)) * 2 - 1) * Math.PI * 0.8
    const reach = size * (1.9 + (i % 3) * 0.45)
    const x = Math.cos(angle) * reach
    const y = Math.sin(angle) * reach
    particle.style.opacity = '0'
    stage.append(particle)
    particle.animate(
      [
        { transform: 'translate(0, 0) scale(0.3)', opacity: 0, easing: KUN_CHAT_EASE_X },
        { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1, offset: 0.6, easing: 'ease-in' },
        { transform: `translate(${x * 1.08}px, ${y + size * 0.7}px) scale(0.3)`, opacity: 0 },
      ],
      { duration: 700, delay: 80 + (i % 3) * 40, fill: 'backwards' }
    )
  }

  const center = glyph(option, fallback, size, true)
  stage.append(center)
  document.body.append(stage)
  center
    .animate(
      [
        { transform: 'scale(1)', easing: KUN_CHAT_EASE_SPRING },
        { transform: 'translateY(-35%) scale(2.4)', offset: 0.3, easing: 'linear' },
        { transform: 'translateY(-35%) scale(2.4)', offset: 0.7, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' },
        { transform: 'scale(1)' },
      ],
      { duration: 900 }
    )
    .finished.catch(() => {})
    .then(() => {
      cancelAnimationFrame(frame)
      stage.remove()
    })
}
