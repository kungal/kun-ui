<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { type Placement } from '@floating-ui/vue'
import { cn, kunRoundedClasses } from '@kungal/ui-core'
import { useResolvedRounded } from '../composables/useResolvedRounded'
import { useKunFloating } from '../composables/useKunFloating'
import { useKunUniqueId } from '../composables/useKunUniqueId'
import { findTriggerControl, toggleIdRef } from '../utils/triggerControl'
import KunKbd from './Kbd.vue'
import type { KunTooltipProps } from './types'

// Nuxt-decoupled Tooltip — explicit imports (vue / @floating-ui/vue /
// @kungal/ui-core). No Nuxt coupling in the original; this just swaps auto-
// imports for explicit ones.
defineOptions({ name: 'KunTooltip' })

const props = withDefaults(defineProps<KunTooltipProps>(), {
  text: '',
  position: 'top',
  className: '',
  delayShow: 100,
  delayHide: 0,
  hideOnMobile: true,
  rounded: undefined,
  showArrow: false,
  shortcut: '',
})

const rounded = useResolvedRounded(() => props.rounded)
const roundedClass = computed(() => kunRoundedClasses[rounded.value])

const triggerRef = ref<HTMLElement | null>(null)
const tooltipRef = ref<HTMLElement | null>(null)
const isVisible = ref(false)
const tooltipId = useKunUniqueId('kun-tooltip')

const describedControl = shallowRef<HTMLElement | null>(null)
watch(isVisible, (visible) => {
  if (describedControl.value) {
    toggleIdRef(describedControl.value, 'aria-describedby', tooltipId.value, false)
  }
  describedControl.value = visible ? findTriggerControl(triggerRef.value) : null
  if (describedControl.value) {
    toggleIdRef(describedControl.value, 'aria-describedby', tooltipId.value, true)
  }
})

let showTimer: ReturnType<typeof setTimeout> | null = null
let hideTimer: ReturnType<typeof setTimeout> | null = null

const { floatingStyles, arrowRef, arrowStyles } = useKunFloating(
  triggerRef,
  tooltipRef,
  {
    placement: () => props.position as Placement,
    open: isVisible,
    offset: 8,
    arrow: props.showArrow,
  }
)

const clearTimers = () => {
  if (showTimer) {
    clearTimeout(showTimer)
    showTimer = null
  }
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

const show = () => {
  clearTimers()
  if (props.delayShow > 0) {
    showTimer = setTimeout(() => (isVisible.value = true), props.delayShow)
  } else {
    isVisible.value = true
  }
}

const hide = () => {
  clearTimers()
  if (props.delayHide > 0) {
    hideTimer = setTimeout(() => (isVisible.value = false), props.delayHide)
  } else {
    isVisible.value = false
  }
}
</script>

<template>
  <div
    ref="triggerRef"
    :class="cn('relative inline-block', className)"
    :aria-describedby="isVisible && !describedControl ? tooltipId : undefined"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
    @keydown.escape="hide"
  >
    <slot />

    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-kun-base ease-kun-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-kun-exit ease-kun-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="isVisible"
          ref="tooltipRef"
          data-kun-overlay
          :id="tooltipId"
          role="tooltip"
          :class="
            cn(
              'bg-content1 z-kun-popover max-w-xs px-3 py-2 text-sm font-medium shadow-kun-md',
              roundedClass,
              hideOnMobile && 'hidden sm:block'
            )
          "
          :style="floatingStyles"
        >
          <slot name="content">{{ text }}</slot>
          <KunKbd v-if="shortcut" :keys="shortcut" class="ml-2" />
          <div
            v-if="showArrow"
            ref="arrowRef"
            class="bg-content1 absolute size-2 rotate-45"
            :style="arrowStyles"
          />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
