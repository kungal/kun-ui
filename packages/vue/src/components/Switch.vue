<script setup lang="ts">
import { computed } from 'vue'
import { cn, type KunUISize } from '@kungal/ui-core'
import { useKunUniqueId } from '../composables/useKunUniqueId'
import { useKunFieldAttrs } from '../utils/fieldAttrs'
import { restoreChecked } from '../utils/restoreChecked'
import type { KunSwitchProps } from './types'

defineOptions({ name: 'KunSwitch', inheritAttrs: false })

const props = withDefaults(defineProps<KunSwitchProps>(), {
  label: '',
  ariaLabel: '',
  className: '',
  disabled: false,
  labelClassName: '',
  size: 'md',
  error: '',
  description: '',
})

const modelValue = defineModel<boolean>({ required: true })
const kunUniqueId = useKunUniqueId('kun-switch')
const messageId = `${kunUniqueId.value}-desc`
const field = useKunFieldAttrs({
  forward: 'aria',
  messageId: () => (props.error || props.description ? messageId : undefined),
  invalid: () => !!props.error,
})

const onChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  modelValue.value = input.checked
  restoreChecked(input, () => ({ checked: modelValue.value }))
}

// Clean-step scale: thumb = track height − 4 (2px inset all round); the on-state
// translate = trackWidth − thumb − 4, so every value lands on a real Tailwind
// step. `md` is the original switch size (unchanged).
interface SwitchSize {
  track: string
  thumb: string
  translate: string
  text: string
  gap: string
}
const switchSizes: Record<KunUISize, SwitchSize> = {
  xs: { track: 'h-4 w-7', thumb: 'size-3', translate: 'translate-x-3', text: 'text-xs', gap: 'ml-2' },
  sm: { track: 'h-5 w-9', thumb: 'size-4', translate: 'translate-x-4', text: 'text-sm', gap: 'ml-2.5' },
  md: { track: 'h-6 w-11', thumb: 'size-5', translate: 'translate-x-5', text: 'text-sm', gap: 'ml-3' },
  lg: { track: 'h-7 w-14', thumb: 'size-6', translate: 'translate-x-7', text: 'text-base', gap: 'ml-3' },
  xl: { track: 'h-8 w-16', thumb: 'size-7', translate: 'translate-x-8', text: 'text-lg', gap: 'ml-3.5' },
}
const size = computed(() => switchSizes[props.size])
</script>

<template>
  <div v-bind="field.rootAttrs()">
  <label
    :class="
      cn(
        'inline-flex cursor-pointer items-center',
        disabled ? 'cursor-not-allowed' : '',
        className
      )
    "
  >
    <!-- The input is laid over the track only, not sr-only: an sr-only input sat
         under the track, so Playwright's getByRole('switch').click() failed its
         hit-target check. Covering the label text too broke getByText(label).click(). -->
    <span class="inline-flex" :style="{ position: 'relative' }">
      <input
        :id="kunUniqueId"
        type="checkbox"
        role="switch"
        class="peer"
        :style="{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          margin: 0,
          opacity: 0,
          zIndex: 1,
          cursor: 'inherit',
        }"
        :checked="modelValue"
        :disabled="disabled"
        :aria-label="label ? undefined : ariaLabel || undefined"
        v-bind="field.controlAttrs()"
        @change="onChange"
      />

      <!-- The ring sits here, on the input's sibling: `peer-*` matches siblings
           only, and on the track nested below it never showed. -->
      <div
        class="relative rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50"
      >
        <div
          class="rounded-full transition-colors duration-kun-fast ease-kun-standard"
          :class="[
            size.track,
            // bg-primary is the mode-correct accent (no dark: pin needed); the
            // white knob reads on it in both themes.
            modelValue ? 'bg-primary' : 'bg-default-500',
            disabled ? 'opacity-50' : '',
            modelValue && disabled ? 'bg-primary-300' : '',
          ]"
        />
        <div
          :class="
            cn(
              'absolute top-0.5 left-0.5 transform rounded-full bg-white transition-transform duration-kun-fast ease-kun-emphasized',
              size.thumb,
              modelValue ? size.translate : 'translate-x-0'
            )
          "
        />
      </div>
    </span>

    <span
      v-if="label"
      :class="
        cn(
          'font-medium',
          size.gap,
          size.text,
          disabled ? 'text-default-400' : '',
          labelClassName
        )
      "
    >
      {{ label }}
    </span>
  </label>

    <p v-if="error" :id="messageId" class="text-danger-text mt-1 text-sm">
      {{ error }}
    </p>
    <p
      v-else-if="description"
      :id="messageId"
      class="text-foreground-muted mt-1 text-sm"
    >
      {{ description }}
    </p>
  </div>
</template>
