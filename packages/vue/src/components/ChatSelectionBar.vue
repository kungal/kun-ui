<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue'
import { cn, kunVariantClasses } from '@kungal/ui-core'
import KunChatCounter from './ChatCounter.vue'
import KunIcon from './Icon.vue'
import { useKunOverlayZIndex } from '../composables/useKunOverlayZIndex'
import { useKunLocale } from '../locale/useKunLocale'
import { resolveKunChatAction } from '../utils/chatActions'
import type { KunChatSelectionBarProps } from './types'

// What a conversation offers for the messages selected in it. Wrap the
// composer (or the header) in it: the bar slides over whatever is in the
// default slot, which keeps its place and its state underneath.
defineOptions({ name: 'KunChatSelectionBar' })

const props = withDefaults(defineProps<KunChatSelectionBarProps>(), {
  visible: false,
  count: 0,
  actions: () => ['copy', 'forward', 'delete'],
  placement: 'bottom',
})

const emit = defineEmits<{
  /** An action was chosen: a built-in key or one of your own items' keys. */
  action: [key: string]
  /** The × was clicked, or Escape pressed: leave selection mode. */
  close: []
}>()

defineSlots<{
  /** What the bar covers while it is up: the composer or the header. */
  default?: () => unknown
  /** Replaces the action buttons. */
  actions?: (props: { count: number }) => unknown
}>()

const slots = useSlots()
const { t } = useKunLocale()
const buttons = computed(() => props.actions.map((action) => resolveKunChatAction(action, t)))

// Only while the bar moves or is up: a composer's own popup may hang outside it.
const clipping = ref(props.visible)
watch(
  () => props.visible,
  (up) => up && (clipping.value = true)
)

// A dialog opened from here, a forward picker say, answers its own Escape;
// a drawer the whole chat sits in waits its turn.
const { claim, release, isTopmost } = useKunOverlayZIndex()
const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || event.defaultPrevented || !props.visible || !isTopmost.value) return
  event.preventDefault()
  emit('close')
}
onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  watch(
    () => props.visible,
    (up) => (up ? claim() : release()),
    { immediate: true }
  )
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  release()
})
</script>

<template>
  <div class="kun-chat-selection-bar" :style="{ position: 'relative', overflow: clipping ? 'clip' : undefined, flexShrink: 0 }">
    <div
      v-if="slots.default"
      class="kun-chat-selection-bar__covered"
      :data-covered="visible || undefined"
      :inert="visible"
    >
      <slot />
    </div>
    <Transition :name="`kun-chat-selection-${placement}`" @after-leave="clipping = false">
      <div
        v-if="visible"
        role="toolbar"
        :aria-label="t('chatSelection.label')"
        :class="
          cn(
            'kun-chat-selection-bar__toolbar bg-content1 border-default/20 flex min-h-14 items-center gap-1 px-2',
            placement === 'bottom' ? 'border-t' : 'border-b'
          )
        "
        :style="slots.default ? { position: 'absolute', inset: 0 } : undefined"
      >
        <button
          type="button"
          class="text-default-600 hover:text-foreground flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-default/20"
          :aria-label="t('chatSelection.cancel')"
          @click="emit('close')"
        >
          <KunIcon name="lucide:x" class="text-xl" />
        </button>
        <span class="min-w-0 flex-1 truncate font-medium tabular-nums" aria-live="polite">
          <KunChatCounter :value="t('chatSelection.count', { count })" />
        </span>
        <slot name="actions" :count="count">
          <button
            v-for="item in buttons"
            :key="item.key"
            type="button"
            :disabled="item.disabled || count === 0"
            :aria-label="item.label"
            :title="item.label"
            :class="
              cn(
                'kun-chat-selection-bar__action flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-medium transition-[background-color,opacity] disabled:opacity-40',
                kunVariantClasses('light', item.color || 'default')
              )
            "
            @click="emit('action', item.key)"
          >
            <KunIcon v-if="item.icon" :name="item.icon" class="text-xl" />
            <span :class="item.icon && 'kun-chat-selection-bar__label'">{{ item.label }}</span>
          </button>
        </slot>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.kun-chat-selection-bar__toolbar {
  container-type: inline-size;
}
/* Beside their icon the labels need the room of a desktop pane; by its own
   width, since a chat is often narrower than its window. */
@container (width < 30rem) {
  .kun-chat-selection-bar__label {
    display: none;
  }
}
.kun-chat-selection-bar__covered {
  transition: opacity 200ms ease-out;
}
.kun-chat-selection-bar__covered[data-covered] {
  opacity: 0;
}
/* telegram-tt's `--select-transition`, 200 ms ease-out. */
.kun-chat-selection-bottom-enter-active,
.kun-chat-selection-bottom-leave-active,
.kun-chat-selection-top-enter-active,
.kun-chat-selection-top-leave-active {
  transition:
    transform 200ms ease-out,
    opacity 200ms ease-out;
}
.kun-chat-selection-bottom-enter-from,
.kun-chat-selection-bottom-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
.kun-chat-selection-top-enter-from,
.kun-chat-selection-top-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .kun-chat-selection-bar__covered,
  .kun-chat-selection-bottom-enter-active,
  .kun-chat-selection-bottom-leave-active,
  .kun-chat-selection-top-enter-active,
  .kun-chat-selection-top-leave-active {
    transition: none;
  }
}
</style>
