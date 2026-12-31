<script setup lang="ts">
import { ref, watch } from 'vue'
import type { KunChatReactionOption } from '@kungal/ui-core'

// Internal: one reaction's art. With a `still_url` the still shows and the
// animated image is only fetched while `playing`, laid over the still once it
// has decoded; without one it is `image_url`, or the native emoji.
defineOptions({ name: 'KunChatReactionGlyph' })

const props = defineProps<{
  option?: KunChatReactionOption
  /** Shown for a key the vocabulary does not have. */
  fallback?: string
  playing?: boolean
  imageClass: string
  emojiClass: string
}>()

const ready = ref(false)
watch(
  () => props.playing,
  () => (ready.value = false)
)
</script>

<template>
  <span
    v-if="option?.still_url || option?.image_url"
    :class="imageClass"
    :style="{ position: 'relative', display: 'inline-block', flexShrink: 0 }"
  >
    <img
      :src="(option.still_url || option.image_url)!"
      alt=""
      :style="{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', visibility: ready ? 'hidden' : undefined }"
      loading="lazy"
      decoding="async"
      draggable="false"
    />
    <img
      v-if="playing && option.still_url && option.image_url"
      :src="option.image_url"
      alt=""
      :style="{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', opacity: ready ? 1 : 0 }"
      decoding="async"
      draggable="false"
      @load="ready = true"
    />
  </span>
  <span v-else :class="emojiClass">{{ option?.emoji ?? fallback }}</span>
</template>
