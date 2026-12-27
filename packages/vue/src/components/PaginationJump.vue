<script setup lang="ts">
import { computed, ref } from 'vue'
import KunButton from './Button.vue'
import KunNumberInput from './NumberInput.vue'
import KunSlider from './Slider.vue'
import { useKunLocale } from '../locale/useKunLocale'

// Internal to KunPagination: the panel behind its compact page indicator,
// shown in a bottom drawer on phones and in a popover elsewhere.
defineOptions({ name: 'KunPaginationJump' })

const props = defineProps<{
  currentPage: number
  totalPage: number
  touch?: boolean
}>()

const emit = defineEmits<{ jump: [page: number] }>()

const { t } = useKunLocale()

const target = ref<number | null>(props.currentPage)
const sliderPage = computed({
  get: () => target.value ?? props.currentPage,
  set: (page: number) => (target.value = page),
})

const inputRef = ref<InstanceType<typeof KunNumberInput> | null>(null)

const submit = () => {
  if (target.value === null) return
  emit('jump', Math.min(props.totalPage, Math.max(1, Math.trunc(target.value))))
}

const selectText = (e: FocusEvent) => {
  if (e.target instanceof HTMLInputElement) e.target.select()
}
</script>

<template>
  <form class="flex flex-col gap-3" @submit.prevent="submit">
    <div class="flex items-center gap-3">
      <div class="min-w-0 flex-1" @focusin="selectText">
        <KunNumberInput
          ref="inputRef"
          v-model="target"
          :min="1"
          :max="totalPage"
          :precision="0"
          :controls="touch"
          :size="touch ? 'lg' : 'sm'"
          :aria-label="t('pagination.jumpLabel')"
          enterkeyhint="go"
        />
      </div>
      <span class="text-foreground-muted shrink-0 text-sm tabular-nums">/ {{ totalPage }}</span>
      <KunButton type="submit" :size="touch ? 'lg' : 'sm'" class-name="shrink-0">
        {{ t('pagination.jump') }}
      </KunButton>
    </div>

    <!-- A touch drag does not move focus out of the number field, and the field
         commits its own stale text on blur: typing 5, dragging to 80 and
         pressing Go went to 5. -->
    <div class="px-3" @pointerdown="inputRef?.blur()" @keydown.enter.prevent="submit">
      <KunSlider
        v-model="sliderPage"
        :min="1"
        :max="totalPage"
        :size="touch ? 'lg' : 'sm'"
        :aria-label="t('pagination.jumpLabel')"
        :format-value="(page: number) => t('pagination.page', { page })"
      />
    </div>

    <div class="flex items-center justify-between">
      <KunButton
        variant="light"
        :size="touch ? 'lg' : 'sm'"
        class-name="px-3 text-sm"
        @click="emit('jump', 1)"
      >
        {{ t('pagination.first') }}
      </KunButton>
      <KunButton
        variant="light"
        :size="touch ? 'lg' : 'sm'"
        class-name="px-3 text-sm"
        @click="emit('jump', totalPage)"
      >
        {{ t('pagination.last') }}
      </KunButton>
    </div>
  </form>
</template>
