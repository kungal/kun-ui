import type { KunUIColor } from '../types.ts'

/** The colours a sender's name can take in a group: every semantic colour but
 *  the neutral one, whose name would read as muted text. */
export const KUN_CHAT_USER_COLORS = [
  'primary',
  'secondary',
  'success',
  'warning',
  'danger',
  'info',
] as const satisfies readonly KunUIColor[]

/** A user's name colour: the same for one id everywhere, on every platform.
 *  A polynomial hash (31), so that neighbouring ids never share a colour. */
export const kunChatUserColor = (id: string): (typeof KUN_CHAT_USER_COLORS)[number] => {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (Math.imul(hash, 31) + id.charCodeAt(i)) >>> 0
  return KUN_CHAT_USER_COLORS[hash % KUN_CHAT_USER_COLORS.length]!
}
