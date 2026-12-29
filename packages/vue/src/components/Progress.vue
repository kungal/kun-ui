<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  cn,
  kunSolidBgClasses,
  kunSolidFgClasses,
  kunRoundedClasses,
  type KunUIColor,
} from '@kungal/ui-core'
import { useResolvedRounded } from '../composables/useResolvedRounded'
import { warnUnnamed } from '../utils/warnUnnamed'
import type { KunProgressProps } from './types'

defineOptions({ name: 'KunProgress' })

const props = withDefaults(defineProps<KunProgressProps>(), {
  value: 0,
  max: 100,
  variant: 'solid',
  color: 'primary',
  size: 'md',
  rounded: undefined,
  showLabel: false,
  indeterminate: false,
  className: '',
  ariaLabel: '',
})

// aria-valuenow is the PERCENTAGE, so the range is 0..100 and not 0..max:
// reporting `max` as the ceiling made a bar of 60 out of 60 announce "100 out
// of 60" to a screen reader whenever max was not 100.
const percentage = computed(() => {
  const safeMax = props.max || 100
  const safeValue = Math.min(Math.max(props.value, 0), safeMax)
  return Math.round((safeValue / safeMax) * 100)
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'h-1'
    case 'sm':
      return 'h-2'
    case 'lg':
      return 'h-4'
    case 'xl':
      return 'h-5'
    case 'md':
    default:
      return 'h-3'
  }
})

const rounded = useResolvedRounded(() => props.rounded)
const roundedClass = computed(() => kunRoundedClasses[rounded.value])

// SVG <circle stroke="currentColor"> needs a text-* class. (Note: default
// maps to text-default here, NOT core's text-foreground, so it's local.)
const strokeColorClasses: Record<KunUIColor, string> = {
  default: 'text-default',
  primary: 'text-primary',
  secondary: 'text-secondary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
}

// Static gradient map — Tailwind JIT can't resolve dynamic
// `from-${color}-400` strings. Source of truth for the gradient variant.
const gradientClasses: Record<KunUIColor, string> = {
  default: 'bg-gradient-to-r from-default-400 to-default-600',
  primary: 'bg-gradient-to-r from-primary-400 to-primary-600',
  secondary: 'bg-gradient-to-r from-secondary-400 to-secondary-600',
  success: 'bg-gradient-to-r from-success-400 to-success-600',
  warning: 'bg-gradient-to-r from-warning-400 to-warning-600',
  danger: 'bg-gradient-to-r from-danger-400 to-danger-600',
  info: 'bg-gradient-to-r from-info-400 to-info-600',
}

// Foreground for the on-bar label (light hues take dark text).
const labelFg = computed(() => kunSolidFgClasses[props.color])

const barClasses = computed(() => {
  const base = kunSolidBgClasses[props.color]
  switch (props.variant) {
    case 'gradient':
      return gradientClasses[props.color]
    case 'striped':
      return `${base} bg-[length:1rem_1rem] bg-gradient-to-r from-white/20 to-transparent animate-[progress-stripes_1s_linear_infinite]`
    case 'solid':
    default:
      return base
  }
})

const barRef = ref<HTMLElement | null>(null)
onMounted(() => warnUnnamed('KunProgress', barRef.value))

const circleRadius = 45
const circleCircumference = 2 * Math.PI * circleRadius
const circleOffset = computed(
  () => circleCircumference - (percentage.value / 100) * circleCircumference
)
</script>

<template>
  <div class="contents">
    <div
      v-if="variant === 'circle'"
      class="relative inline-flex items-center justify-center"
      ref="barRef"
      role="progressbar"
      :aria-label="ariaLabel || undefined"
      :aria-valuenow="indeterminate ? undefined : percentage"
      :aria-valuemin="0"
      :aria-valuemax="100"
    >
      <svg
        class="h-24 w-24 -rotate-90 transform"
        :class="indeterminate && 'animate-spin'"
        viewBox="0 0 100 100"
      >
        <circle
          class="text-default-300"
          stroke="currentColor"
          stroke-width="10"
          fill="transparent"
          r="45"
          cx="50"
          cy="50"
        />
        <circle
          :class="strokeColorClasses[color]"
          stroke="currentColor"
          stroke-width="10"
          fill="transparent"
          r="45"
          cx="50"
          cy="50"
          stroke-linecap="round"
          :stroke-dasharray="circleCircumference"
          :stroke-dashoffset="indeterminate ? circleCircumference * 0.7 : circleOffset"
          style="transition: stroke-dashoffset 0.35s ease"
        />
      </svg>
      <span v-if="showLabel && !indeterminate" class="absolute text-sm font-medium">
        {{ percentage }}%
      </span>
    </div>

    <div
      v-else
      class="bg-default-300 relative w-full overflow-hidden"
      ref="barRef"
      role="progressbar"
      :aria-label="ariaLabel || undefined"
      :aria-valuenow="indeterminate ? undefined : percentage"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :class="[sizeClasses, roundedClass, className]"
    >
      <!-- Indeterminate: a partial bar sweeps across (unknown progress). -->
      <div
        v-if="indeterminate"
        :class="
          cn(
            'absolute inset-y-0 w-2/5 animate-[kun-progress-indeterminate_1.5s_ease-in-out_infinite]',
            roundedClass,
            barClasses
          )
        "
      />
      <div
        v-else
        :class="
          cn(
            'flex h-full items-center transition-all duration-kun-slow ease-kun-out',
            barClasses
          )
        "
        :style="`width:${percentage}%`"
      >
        <span
          v-if="showLabel"
          :class="cn('px-2 text-xs font-medium', labelFg)"
        >
          {{ percentage }}%
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes progress-stripes {
  from {
    background-position: 1rem 0;
  }
  to {
    background-position: 0 0;
  }
}
</style>

<!-- Unscoped: the indeterminate fill references this keyframe via a Tailwind
     `animate-[…]` class, which is generated outside the scoped layer — so the
     keyframe name must stay global (un-renamed by Vue's scoped-style rewrite). -->
<style>
@keyframes kun-progress-indeterminate {
  0% {
    transform: translateX(-150%);
  }
  100% {
    transform: translateX(350%);
  }
}
</style>
