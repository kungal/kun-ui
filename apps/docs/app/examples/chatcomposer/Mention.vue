<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { KunChatFormattedText, KunChatUser } from '@kungal/ui-vue'
import { ME, demoUsers } from '~/utils/chatDemo'
import { KUN_AVATAR_POOL } from '~/utils/avatarPool'

// Type @ in the text. `mention-query` hands over what follows it: the senders
// already on screen answer at once, the rest of the group comes from the
// server (NextMoe: GET /conversations/{id}/members?q=), after a pause in the
// typing. ↑ ↓ choose, Enter or Tab inserts, Esc puts the list away.
const onScreen = demoUsers.filter((u) => u.id !== ME && !u.deleted)
const group: KunChatUser[] = [
  '雪之下小夏', '雪村千鹤', 'Kun Moe', 'KunKun [bot]', '樱井', '月岛雫', '夏目蓝', '白河琴理', 'Ayanami', 'Sora',
].map((name, i) => ({ id: String(2001 + i), name, avatar: KUN_AVATAR_POOL[i + 16]! }))

const items = ref<KunChatUser[]>([])
const loading = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const onQuery = (query: string | null) => {
  clearTimeout(timer)
  const matches = (u: KunChatUser) => u.name.toLowerCase().includes((query ?? '').toLowerCase())
  items.value = query === null ? [] : onScreen.filter(matches)
  loading.value = !!query
  if (!query) return
  timer = setTimeout(() => {
    items.value = [...items.value, ...group.filter(matches)]
    loading.value = false
  }, 500)
}

const draft = ref('[@雪之下小春](mention:1002) 第三章润色好了吗?')
const sent = ref<KunChatFormattedText | null>(null)
</script>

<template>
  <div class="w-full border-default/20 overflow-hidden rounded-kun-lg border">
    <pre
      v-if="sent"
      class="bg-default-100 max-h-48 overflow-auto p-3 text-xs"
    >{{ JSON.stringify(sent, null, 2) }}</pre>
    <KunChatComposer
      v-model="draft"
      :mention-items="items"
      :mention-loading="loading"
      @mention-query="onQuery"
      @send="(m) => (sent = m)"
    />
  </div>
</template>
