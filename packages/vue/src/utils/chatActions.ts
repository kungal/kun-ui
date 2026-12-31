import type { KunTranslate, KunUIColor } from '@kungal/ui-core'
import type { KunChatMessageAction, KunChatMessageActionKey, KunChatMessageMenuItem } from '../components/types'

type Label = Exclude<Parameters<KunTranslate>[0], undefined>

const BUILT_IN: Record<KunChatMessageActionKey, { icon: string; label: Label; color?: KunUIColor }> = {
  reply: { icon: 'lucide:reply', label: 'chatMenu.reply' },
  replies: { icon: 'lucide:message-square-reply', label: 'chatMenu.viewReplies' },
  quote: { icon: 'lucide:quote', label: 'chatMenu.quote' },
  copy: { icon: 'lucide:copy', label: 'chatMenu.copy' },
  'copy-link': { icon: 'lucide:link-2', label: 'chatMenu.copyLink' },
  forward: { icon: 'lucide:forward', label: 'chatMenu.forward' },
  edit: { icon: 'lucide:pencil', label: 'chatMenu.edit' },
  pin: { icon: 'lucide:pin', label: 'chatMenu.pin' },
  unpin: { icon: 'lucide:pin-off', label: 'chatMenu.unpin' },
  retry: { icon: 'lucide:rotate-cw', label: 'chatMenu.retry' },
  select: { icon: 'lucide:circle-check', label: 'chatMenu.select' },
  delete: { icon: 'lucide:trash-2', label: 'chatMenu.delete', color: 'danger' },
  report: { icon: 'lucide:flag', label: 'chatMenu.report', color: 'danger' },
}

export const kunChatActionKey = (action: KunChatMessageAction) =>
  typeof action === 'string' ? action : action.key

export const resolveKunChatAction = (
  action: KunChatMessageAction,
  t: KunTranslate
): KunChatMessageMenuItem => {
  if (typeof action !== 'string') {
    if (!('count' in action)) return action
    return {
      key: action.key,
      icon: BUILT_IN.replies.icon,
      label: action.count > 0 ? t('chatMenu.replies', { count: action.count }) : t('chatMenu.viewReplies'),
    }
  }
  const { icon, label, color } = BUILT_IN[action]
  return { key: action, icon, label: t(label), color }
}
