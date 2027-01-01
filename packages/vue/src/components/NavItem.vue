<script setup lang="ts">
import { computed } from 'vue'
import { cn, kunVariantClasses } from '@kungal/ui-core'
import KunButton from './Button.vue'
import KunIcon from './Icon.vue'
import type { KunNavItemProps } from './types'

defineOptions({ name: 'KunNavItem' })

const props = withDefaults(defineProps<KunNavItemProps>(), {
  icon: '',
  href: '',
  current: false,
  stacked: false,
  color: 'primary',
  disabled: false,
  className: '',
})

const emits = defineEmits<{
  click: [event: MouseEvent]
}>()

// Stacked, only the icon is marked. Filling the whole item drew a block that
// touched the edge of a phone's screen.
const pillClass = computed(() => {
  if (!props.stacked) return ''
  return cn(
    'rounded-full px-4.5 py-1 transition-colors',
    props.current
      ? kunVariantClasses('flat', props.color)
      : 'border border-transparent group-hover:bg-default/20'
  )
})
</script>

<template>
  <KunButton
    :variant="current && !stacked ? 'flat' : 'light'"
    :color="current ? color : 'default'"
    :href="href"
    :disabled="disabled"
    full-width
    :aria-current="current ? 'page' : undefined"
    :class-name="
      cn(
        stacked
          ? 'group flex-col gap-0.5 px-0 py-1 hover:bg-transparent'
          : 'justify-start gap-2',
        stacked && !current && 'text-foreground-muted',
        props.className
      )
    "
    @click="emits('click', $event)"
  >
    <span
      v-if="$slots.icon || icon"
      :class="cn('flex shrink-0 items-center justify-center', pillClass)"
    >
      <slot name="icon">
        <KunIcon :name="icon" :class-name="stacked ? 'size-5' : 'size-4'" />
      </slot>
    </span>
    <span
      :class="
        stacked
          ? cn('w-full truncate text-center text-xs', current && 'font-semibold')
          : ''
      "
    >
      {{ label }}
    </span>
  </KunButton>
</template>
