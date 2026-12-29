<script setup lang="ts">
import { computed, ref } from 'vue'
const isPublic = ref(false)

// The switch follows `isPublic`, so it stays off until the dialog is confirmed.
const model = computed({
  get: () => isPublic.value,
  set: async (on: boolean) => {
    if (on) {
      const ok = await useKunAlert({
        title: '公开这个收藏夹?',
        message: '公开后任何人都能看到其中的内容。',
      })
      if (!ok) return
    }
    isPublic.value = on
  },
})
</script>

<template>
  <KunSwitch v-model="model" label="公开收藏夹" />
</template>
