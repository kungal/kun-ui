import { mergeIdRefs } from './fieldAttrs'

const CONTROL =
  'button,a[href],input:not([disabled]),select,textarea,summary,[contenteditable]:not([contenteditable="false"]),[tabindex]:not([tabindex="-1"])'

// A trigger slot is wrapped in a <div>, and the wrapper is not what gets focused.
// ARIA put on it is lost: `aria-expanded` is not even allowed on a generic element
// (axe: "ARIA attribute is not allowed"), and a screen reader on the button inside
// reads neither it nor `aria-describedby`. Radix, Reka and React Aria put both on
// the trigger element, so the attributes go to the control inside.
export const findTriggerControl = (
  wrapper: HTMLElement | null | undefined
): HTMLElement | null => wrapper?.querySelector<HTMLElement>(CONTROL) ?? null

/** Adds one id to an IDREF-list attribute, or takes it out, keeping the rest. */
export const toggleIdRef = (el: Element, attr: string, id: string, on: boolean) => {
  const others = (el.getAttribute(attr) ?? '').split(/\s+/).filter((x) => x && x !== id)
  const next = mergeIdRefs(...others, on ? id : undefined)
  if (next) el.setAttribute(attr, next)
  else el.removeAttribute(attr)
}
