<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import type { KunChatSendStatus } from '@kungal/ui-core'
import KunIcon from './Icon.vue'
import { useKunLocale } from '../locale/useKunLocale'

// Internal: the delivery state of an own message. The box is the same size in
// every state, so a change never moves the text beside it. The ticks are
// uncovered from the left by two opposed translations, which reads as drawing
// them and stays on the compositor; a stroke-dashoffset would repaint.
defineOptions({ name: 'KunChatStatusIcon' })

const props = defineProps<{ status: KunChatSendStatus }>()
const { t } = useKunLocale()

const from = ref<KunChatSendStatus | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined
watch(
  () => props.status,
  (_, prev) => {
    from.value = prev
    clearTimeout(timer)
    timer = setTimeout(() => (from.value = null), 400)
  }
)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span
    class="kun-chat-status"
    :data-status="status"
    role="img"
    :aria-label="t(`chatStatus.${status}`)"
    :style="{ position: 'relative', display: 'inline-block', width: '1em', height: '1em', flexShrink: 0, verticalAlign: '-0.125em' }"
  >
    <KunIcon
      v-if="status === 'failed'"
      name="lucide:circle-alert"
      class="kun-chat-status__layer"
    />
    <svg
      v-if="status === 'sending' || from === 'sending'"
      viewBox="0 0 24 24"
      aria-hidden="true"
      :class="['kun-chat-status__layer', status !== 'sending' && 'kun-chat-status__clock--out']"
    >
      <path d="M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0" />
    </svg>
    <span
      v-if="status === 'sent' || status === 'read'"
      :class="['kun-chat-status__layer', from && from !== 'sent' && from !== 'read' && 'kun-chat-status__draw']"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 7 17l-5-5" /></svg>
    </span>
    <span
      v-if="status === 'read'"
      :class="['kun-chat-status__layer', from && 'kun-chat-status__draw']"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 10-7.5 7.5L13 16" /></svg>
    </span>
  </span>
</template>

<style scoped>
.kun-chat-status__layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  width: 100%;
  height: 100%;
}
.kun-chat-status svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.kun-chat-status svg,
.kun-chat-status path {
  color: inherit;
}
.kun-chat-status__draw {
  animation: kun-chat-status-uncover 260ms cubic-bezier(0.4, 0, 0.2, 1) both;
}
.kun-chat-status__draw > svg {
  animation: kun-chat-status-hold 260ms cubic-bezier(0.4, 0, 0.2, 1) both;
}
.kun-chat-status__clock--out {
  animation: kun-chat-status-out 150ms ease-out both;
}
@keyframes kun-chat-status-uncover {
  from {
    transform: translateX(-100%);
  }
}
@keyframes kun-chat-status-hold {
  from {
    transform: translateX(100%);
  }
}
@keyframes kun-chat-status-out {
  to {
    transform: scale(0.6);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .kun-chat-status__draw,
  .kun-chat-status__draw > svg {
    animation: none;
  }
  .kun-chat-status__clock--out {
    display: none;
  }
}
</style>
