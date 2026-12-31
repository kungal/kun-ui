<script setup lang="ts">
import { ref } from 'vue'

// The bar covers whatever it wraps, here a composer, which stays mounted and
// inert below it. Escape and the × both emit `close`.
const visible = ref(true)
const count = ref(3)
const log = ref('')
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="border-default/20 overflow-hidden rounded-kun-lg border">
      <KunChatSelectionBar
        :visible="visible"
        :count="count"
        :actions="['copy', 'forward', { key: 'save', label: '收藏', icon: 'lucide:heart' }, 'delete']"
        @close="visible = false"
        @action="(key) => (log = `action → ${key}`)"
      >
        <KunChatComposer />
      </KunChatSelectionBar>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <KunButton size="sm" variant="flat" @click="visible = !visible">{{ visible ? '收起' : '显示' }}</KunButton>
      <KunButton size="sm" variant="flat" @click="count += 1">多选一条</KunButton>
      <KunButton size="sm" variant="flat" @click="count = Math.max(0, count - 1)">少选一条</KunButton>
      <code class="text-foreground-muted text-xs">{{ log }}</code>
    </div>
  </div>
</template>
