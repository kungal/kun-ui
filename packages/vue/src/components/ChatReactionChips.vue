<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  cn,
  type KunChatReaction,
  type KunChatReactionOption,
  type KunChatUser,
} from '@kungal/ui-core'
import KunAvatar from './Avatar.vue'
import KunChatCounter from './ChatCounter.vue'
import KunChatReactionGlyph from './ChatReactionGlyph.vue'
import { useKunLocale } from '../locale/useKunLocale'
import { useKunLongPress } from '../composables/useKunLongPress'
import { playKunChatReactionEffect } from '../utils/chatMotion'
import { resolveKunChatUser } from '../utils/chat'
import type { KunChatReactionClickDetail } from './types'

// Internal: the reaction chips under a message. The default slot is the
// message's meta, which shares their last line.
defineOptions({ name: 'KunChatReactionChips' })

const props = defineProps<{
  reactions: KunChatReaction[]
  options: KunChatReactionOption[]
  users: ReadonlyMap<string, KunChatUser>
  currentUserId?: string
  /** On the viewer's own bubble, whose surface is already tinted. */
  tinted: boolean
  disabled: boolean
  /** The message was on screen before its first reaction: that one pops in
   *  too. */
  arrived: boolean
  /** Someone listens for who reacted; otherwise a right click is the message
   *  menu's. */
  inspectable: boolean
}>()

const emit = defineEmits<{
  react: [reaction: string | null]
  inspect: [detail: KunChatReactionClickDetail]
}>()

const { t } = useKunLocale()
const root = ref<{ $el: HTMLElement } | null>(null)

const option = (key: string) => props.options.find((o) => o.key === key)
const label = (r: KunChatReaction) =>
  t('chat.reactionCount', { label: option(r.reaction)?.label ?? r.reaction, count: r.count })

// The viewer is moved in or out by `reacted`: a site updates its own reaction
// optimistically, and may leave the ids to the server's answer.
const AVATARS = 3
const reactors = (r: KunChatReaction) => {
  if (!r.reactors || r.count > AVATARS) return null
  const me = props.currentUserId
  const ids = r.reactors.filter((id) => id !== me || r.reacted)
  if (me && r.reacted && !ids.includes(me)) ids.push(me)
  return ids.length === r.count ? ids.map((id) => resolveKunChatUser(props.users, id, t)) : null
}
const chips = computed(() => props.reactions.map((r) => ({ ...r, option: option(r.reaction), faces: reactors(r) })))

const hovered = ref<string | null>(null)
const picked = ref<string | null>(null)
let pickedTimer: ReturnType<typeof setTimeout> | undefined

const celebrate = async (key: string) => {
  picked.value = key
  clearTimeout(pickedTimer)
  pickedTimer = setTimeout(() => (picked.value = null), 3000)
  await nextTick()
  const chip = root.value?.$el.querySelector<HTMLElement>(`[data-kun-chip="${CSS.escape(key)}"] [data-kun-glyph]`)
  if (chip) playKunChatReactionEffect(chip, option(key), key)
}
const mine = () => props.reactions.filter((r) => r.reacted).map((r) => r.reaction)
watch(mine, (now, before) => {
  for (const key of now) if (!before.includes(key)) celebrate(key)
})
onMounted(() => {
  if (props.arrived) mine().forEach(celebrate)
})
onBeforeUnmount(() => clearTimeout(pickedTimer))

const chipOf = (target: EventTarget | null) => (target as HTMLElement | null)?.closest<HTMLElement>('[data-kun-chip]')
const press = useKunLongPress({
  enabled: (event) => props.inspectable && !props.disabled && !!chipOf(event.target),
  onMenu: (event, target) => {
    const chip = chipOf(target)
    const reaction = props.reactions.find((r) => r.reaction === chip?.dataset.kunChip)
    if (chip && reaction) {
      emit('inspect', { reaction, target: chip, x: event.clientX, y: event.clientY })
    }
  },
})
// The list's own long press and swipe start from the same pointer.
const onPointerdown = (event: PointerEvent) => {
  press.pointerdown(event)
  if (event.pointerType !== 'mouse' && props.inspectable && chipOf(event.target)) event.stopPropagation()
}
</script>

<template>
  <TransitionGroup
    ref="root"
    tag="div"
    name="kun-chat-chip"
    :appear="arrived"
    class="flex flex-wrap items-center gap-1"
    :style="{ position: 'relative' }"
    role="group"
    :aria-label="t('chat.reactions')"
    @pointerdown="onPointerdown"
    @pointermove="press.pointermove"
    @pointerup="press.pointerup"
    @pointercancel="press.pointercancel"
    @contextmenu="press.contextmenu"
  >
    <button
      v-for="r in chips"
      :key="r.reaction"
      type="button"
      :data-kun-chip="r.reaction"
      :disabled="disabled"
      :aria-pressed="r.reacted"
      :aria-label="label(r)"
      :title="r.option?.label"
      :class="
        cn(
          'kun-chat-chip inline-flex h-7 items-center gap-1 rounded-full px-2 text-sm tabular-nums',
          r.reacted
            ? 'bg-primary text-primary-foreground'
            : tinted
              ? 'bg-primary-200 text-primary-700 hover:bg-primary-300'
              : 'bg-primary/10 text-primary-700 hover:bg-primary/20',
          r.faces && 'pr-1'
        )
      "
      @click="!disabled && emit('react', r.reacted ? null : r.reaction)"
      @pointerenter="hovered = r.reaction"
      @pointerleave="hovered = null"
    >
      <KunChatReactionGlyph
        data-kun-glyph
        :option="r.option"
        :fallback="r.reaction"
        :playing="hovered === r.reaction || picked === r.reaction"
        image-class="size-5"
        emoji-class="text-base leading-none"
      />
      <span v-if="r.faces" class="flex" aria-hidden="true">
        <KunAvatar
          v-for="(user, i) in r.faces"
          :key="user.id"
          :user="user.avatarUser"
          :is-navigation="false"
          :class-name="cn('size-5', i > 0 && '-ml-1.5')"
          :image-class-name="
            cn('size-5', r.faces.length > 1 && 'ring-2', r.reacted ? 'ring-primary' : tinted ? 'ring-primary-200' : 'ring-content1')
          "
        />
      </span>
      <KunChatCounter v-else :value="String(r.count)" />
    </button>
    <slot />
  </TransitionGroup>
</template>

<style>
.kun-chat-chip {
  transition:
    background-color 150ms,
    color 150ms;
  -webkit-touch-callout: none;
}
.kun-chat-chip:active {
  scale: 0.94;
}
.kun-chat-chip-move {
  transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1);
}
.kun-chat-chip.kun-chat-chip-enter-active {
  transition:
    transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 150ms ease-out;
}
.kun-chat-chip.kun-chat-chip-leave-active {
  position: absolute;
  transition:
    transform 150ms ease-in,
    opacity 150ms ease-in;
}
.kun-chat-chip.kun-chat-chip-enter-from,
.kun-chat-chip.kun-chat-chip-leave-to {
  transform: scale(0.2);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .kun-chat-chip.kun-chat-chip-enter-active,
  .kun-chat-chip.kun-chat-chip-leave-active,
  .kun-chat-chip-move {
    transition: none;
  }
}
</style>
