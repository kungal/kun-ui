<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cn, type KunChatPoll } from '@kungal/ui-core'
import KunChatCounter from './ChatCounter.vue'
import KunIcon from './Icon.vue'
import { useKunLocale } from '../locale/useKunLocale'

// Internal: the answers of a poll, under the question the message's text is.
// Both states lay an option out alike, so answering does not move the bubble:
// the circle gives way to the percentage, and the bar has had its room.
defineOptions({ name: 'KunChatPoll' })

const props = defineProps<{
  poll: KunChatPoll
  /** On the viewer's own bubble, whose surface is already tinted. */
  tinted: boolean
  /** Votes are not taken, e.g. while the message is still being sent. */
  disabled: boolean
}>()

const emit = defineEmits<{
  vote: [optionIds: number[]]
  voters: [optionId: number]
}>()

const { t } = useKunLocale()

// The server closes a poll by the clock without a word to anyone.
const expired = ref(false)
let closing: ReturnType<typeof setTimeout> | undefined
const MAX_DELAY = 2 ** 31 - 1
const watchClock = () => {
  clearTimeout(closing)
  const left = props.poll.closes_at ? Date.parse(props.poll.closes_at) - Date.now() : NaN
  expired.value = left <= 0
  if (left > 0 && left < MAX_DELAY) closing = setTimeout(watchClock, left)
}
onMounted(() => watch(() => props.poll.closes_at, watchClock, { immediate: true }))

const closed = computed(() => props.poll.closed || expired.value)
const voted = computed(() => props.poll.chosen.length > 0)
const results = computed(() => voted.value || closed.value)
const kind = computed(() =>
  [
    props.poll.anonymous ? t('chatPoll.anonymous') : t('chatPoll.public'),
    props.poll.multiple && t('chatPoll.multiple'),
    closed.value && t('chatPoll.closed'),
  ]
    .filter(Boolean)
    .join(' · ')
)

const options = computed(() =>
  props.poll.options.map((o) => {
    const percent = props.poll.total_voters
      ? Math.min(100, Math.round((o.votes / props.poll.total_voters) * 100))
      : 0
    return { ...o, percent, chosen: props.poll.chosen.includes(o.id) }
  })
)

// The bars grow when an answer brings the results up, not on a poll that is
// scrolled to with its results already in.
const revealed = ref(false)
watch(results, (shown) => (revealed.value = shown))

const picked = ref<number[]>([])
const pending = ref<number[] | null>(null)
let giveUp: ReturnType<typeof setTimeout> | undefined
const settle = () => {
  clearTimeout(giveUp)
  pending.value = null
}
watch(
  () => props.poll,
  () => {
    settle()
    if (results.value) picked.value = []
  }
)
onBeforeUnmount(() => {
  clearTimeout(closing)
  settle()
})

// The site answers by updating the poll. One that fails to leaves it as it
// was, so the spinner ends on its own.
const send = (ids: number[]) => {
  if (props.disabled || pending.value) return
  pending.value = ids
  giveUp = setTimeout(settle, 8000)
  emit('vote', ids)
}
const choose = (id: number) => {
  if (props.disabled || pending.value) return
  if (!props.poll.multiple) return send([id])
  picked.value = picked.value.includes(id) ? picked.value.filter((p) => p !== id) : [...picked.value, id]
}
const onOption = (id: number) => {
  if (!results.value) choose(id)
  else emit('voters', id)
}
const opens = (votes: number) => (results.value ? !props.poll.anonymous && votes > 0 : true)
const resultLabel = (o: { text: string; percent: number; votes: number; chosen: boolean }) =>
  t('chatPoll.result', { text: o.text, percent: o.percent, count: o.votes }) +
  (o.chosen ? ` (${t('chatPoll.chosen')})` : '')
const mutedClass = computed(() => (props.tinted ? 'text-primary-text' : 'text-foreground-muted'))
const linkClass =
  'text-primary-text rounded-kun-sm px-1 font-medium transition-opacity hover:underline disabled:no-underline disabled:opacity-40'
</script>

<template>
  <div class="px-3 pb-1.5">
    <div :class="cn('text-xs', mutedClass)">{{ kind }}</div>
    <div class="mt-1.5 flex flex-col" :role="results || poll.multiple ? 'group' : 'radiogroup'" :aria-label="t('chatPoll.label')">
      <component
        :is="opens(o.votes) ? 'button' : 'div'"
        v-for="o in options"
        :key="o.id"
        :type="opens(o.votes) ? 'button' : undefined"
        :role="results ? undefined : poll.multiple ? 'checkbox' : 'radio'"
        :aria-checked="results ? undefined : picked.includes(o.id)"
        :disabled="opens(o.votes) && !results && disabled ? true : undefined"
        :aria-label="results && opens(o.votes) ? resultLabel(o) : undefined"
        :class="
          cn(
            'kun-chat-poll__option -mx-1 rounded-kun-sm px-1 pt-1.5 pb-1 text-left transition-colors',
            opens(o.votes) && (tinted ? 'hover:bg-primary/10' : 'hover:bg-default/10'),
            opens(o.votes) && !results && disabled && 'cursor-default hover:bg-transparent'
          )
        "
        @click="opens(o.votes) && onOption(o.id)"
      >
        <span class="flex h-6 items-center justify-end">
          <Transition name="kun-chat-poll-swap">
            <span v-if="results" class="absolute text-sm font-semibold tabular-nums">
              <KunChatCounter :value="`${o.percent}%`" />
            </span>
            <KunIcon
              v-else-if="pending?.includes(o.id)"
              name="svg-spinners:90-ring-with-bg"
              class="text-primary absolute text-xl"
            />
            <span
              v-else
              :class="
                cn(
                  'border-default-400 absolute flex size-5 items-center justify-center border-2',
                  poll.multiple ? 'rounded-[0.3rem]' : 'rounded-full'
                )
              "
            >
              <span
                v-if="poll.multiple"
                :data-on="picked.includes(o.id) || undefined"
                class="kun-chat-poll__tick bg-primary text-primary-foreground absolute -inset-0.5 flex items-center justify-center rounded-[0.3rem]"
              >
                <KunIcon name="lucide:check" class="text-sm text-primary-foreground" />
              </span>
            </span>
          </Transition>
        </span>
        <span class="min-w-0 self-center" :style="{ overflowWrap: 'anywhere' }">{{ o.text }}</span>
        <span class="flex h-4 items-center justify-end">
          <Transition name="kun-chat-poll-swap">
            <span
              v-if="results && o.chosen"
              role="img"
              :aria-label="t('chatPoll.chosen')"
              class="bg-primary text-primary-foreground flex size-4 items-center justify-center rounded-full"
            >
              <KunIcon name="lucide:check" class="text-[0.6875rem] text-primary-foreground" />
            </span>
          </Transition>
        </span>
        <span class="flex h-4 items-center">
          <span
            :class="
              cn(
                'block h-1 w-full rounded-full transition-opacity duration-kun-fast',
                tinted ? 'bg-primary/20' : 'bg-default/20',
                !results && 'opacity-0'
              )
            "
            :style="{ overflow: 'hidden' }"
          >
            <span
              v-if="results"
              :class="cn('kun-chat-poll__bar bg-primary block h-full rounded-full', revealed && 'kun-chat-poll__bar--grow')"
              :style="{ transform: `translateX(${Math.max(2, o.percent) - 100}%)` }"
            />
          </span>
        </span>
      </component>
    </div>
    <div class="mt-1 flex min-h-5 flex-wrap items-center gap-x-2 text-xs">
      <span :class="mutedClass">
        {{ poll.total_voters ? t('chatPoll.voters', { count: poll.total_voters }) : t('chatPoll.noVoters') }}
      </span>
      <button
        v-if="voted && !closed"
        type="button"
        :disabled="disabled || !!pending"
        :class="linkClass"
        @click="send([])"
      >
        {{ t('chatPoll.retract') }}
      </button>
      <button
        v-else-if="poll.multiple && !results"
        type="button"
        :disabled="disabled || !!pending || !picked.length"
        :class="linkClass"
        @click="send(picked)"
      >
        {{ t('chatPoll.vote') }}
      </button>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.kun-chat-poll__option {
  display: grid;
  grid-template-columns: 2.25rem minmax(0, 1fr);
  column-gap: 0.625rem;
}
.kun-chat-poll__option > span {
  position: relative;
}
.kun-chat-poll__tick {
  transform: scale(0);
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.kun-chat-poll__tick[data-on] {
  transform: none;
}
/* telegram-tt grows them in 500 ms ease-out. */
.kun-chat-poll__bar {
  transition: transform 500ms ease-out;
}
.kun-chat-poll__bar--grow {
  animation: kun-chat-poll-grow 500ms ease-out backwards;
}
@keyframes kun-chat-poll-grow {
  from {
    transform: translateX(-100%);
  }
}
.kun-chat-poll-swap-enter-active,
.kun-chat-poll-swap-leave-active {
  transition:
    transform 180ms ease-out,
    opacity 180ms ease-out;
}
.kun-chat-poll-swap-enter-from,
.kun-chat-poll-swap-leave-to {
  transform: scale(0.5);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .kun-chat-poll__tick,
  .kun-chat-poll__bar,
  .kun-chat-poll-swap-enter-active,
  .kun-chat-poll-swap-leave-active {
    transition: none;
  }
  .kun-chat-poll__bar--grow {
    animation: none;
  }
}
</style>
