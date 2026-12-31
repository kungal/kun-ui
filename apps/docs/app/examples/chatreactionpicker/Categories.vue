<script setup lang="ts">
import { ref } from 'vue'
import { demoReactionSet } from '~/utils/chatDemo'

// The recently used keys are yours to keep: newest first, wherever the site
// stores such things.
const current = ref<string | null>(null)
const recent = ref(['heart', 'salute', 'whale'])
const remember = (key: string | null) => {
  if (key) recent.value = [key, ...recent.value.filter((k) => k !== key)].slice(0, 16)
}
</script>

<template>
  <div class="bg-content1 border-default/20 w-full max-w-sm rounded-kun-lg border p-1">
    <KunChatReactionPicker
      v-model="current"
      :options="demoReactionSet"
      :recent-reactions="recent"
      @select="remember"
    />
  </div>
</template>
