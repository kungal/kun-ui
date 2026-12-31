<script setup lang="ts">
import { onBeforeUnmount, shallowRef, watch } from 'vue'
import { prefersReducedMotion } from '../utils/chatMotion'

// Internal: a number whose changed digits roll, up for more and down for less
// (telegram-tt's AnimatedCounter: 200 ms, compared from the last character).
// Between changes it is plain text.
defineOptions({ name: 'KunChatCounter' })

const props = defineProps<{ value: string }>()

const DURATION = 200
const rolling = shallowRef<{ id: number; up: boolean; chars: { now: string; was: string }[] } | null>(null)
let id = 0
let timer: ReturnType<typeof setTimeout> | undefined

const amount = (text: string) => Number(text.replace(/\D+/g, '')) || 0

watch(
  () => props.value,
  (next, prev) => {
    if (prefersReducedMotion()) return
    const now = Array.from(next)
    const was = Array.from(prev)
    const chars = now.map((c, i) => ({ now: c, was: was[was.length - now.length + i] ?? '' }))
    rolling.value = { id: ++id, up: amount(next) >= amount(prev), chars }
    clearTimeout(timer)
    timer = setTimeout(() => (rolling.value = null), DURATION + 20)
  }
)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span class="kun-chat-counter" :style="{ display: 'inline-flex', whiteSpace: 'pre' }">
    <template v-if="rolling">
      <span
        v-for="(c, i) in rolling.chars"
        :key="`${rolling.id}:${i}`"
        :data-up="rolling.up || undefined"
        :style="{ position: 'relative' }"
      >
        <template v-if="c.now === c.was">{{ c.now }}</template>
        <template v-else>
          <span class="kun-chat-counter__in">{{ c.now }}</span>
          <span class="kun-chat-counter__out" aria-hidden="true">{{ c.was }}</span>
        </template>
      </span>
    </template>
    <template v-else>{{ value }}</template>
  </span>
</template>

<style scoped>
.kun-chat-counter span {
  --from: -70%;
}
.kun-chat-counter [data-up],
.kun-chat-counter [data-up] span {
  --from: 70%;
}
.kun-chat-counter__in {
  display: inline-block;
  animation: kun-chat-counter-in 200ms ease-out both;
}
.kun-chat-counter__out {
  position: absolute;
  top: 0;
  left: 0;
  animation: kun-chat-counter-out 200ms ease-out both;
}
@keyframes kun-chat-counter-in {
  from {
    transform: translateY(var(--from));
    opacity: 0;
  }
}
@keyframes kun-chat-counter-out {
  to {
    transform: translateY(calc(var(--from) * -1));
    opacity: 0;
  }
}
</style>
