<script setup lang="ts">
import { ref } from 'vue'
import type { KunChatMessage, KunChatMessageAction } from '@kungal/ui-vue'
import { DEMO_TZ, ME, demoReactions, demoUsers, makeDirectConversation } from '~/utils/chatDemo'

// Selection mode. The list keeps the selected seqs; KunChatSelectionBar slides
// over the composer it wraps, which keeps its draft underneath. Drag over the
// rows with a mouse to take several at once.
const messages = ref(makeDirectConversation())
const selecting = ref(true)
const selected = ref<number[]>([])

const actions = (): KunChatMessageAction[] => ['reply', 'copy', 'forward', 'delete', 'select']
const onAction = (action: string, message: KunChatMessage) => {
  if (action !== 'select') return
  selecting.value = true
  selected.value = [message.seq]
}
const stop = () => {
  selecting.value = false
  selected.value = []
}
const onBar = (action: string) => {
  if (action === 'delete') {
    messages.value = messages.value.filter((m) => !selected.value.includes(m.seq))
  }
  stop()
}
</script>

<template>
  <div class="border-default/20 flex h-[30rem] w-full flex-col overflow-hidden rounded-kun-lg border">
    <KunChatMessageList
      v-model:selected="selected"
      class="bg-default-100 flex-1"
      :selecting="selecting"
      :messages="messages"
      :users="demoUsers"
      :current-user-id="ME"
      :actions="actions"
      :reaction-options="demoReactions"
      :time-zone="DEMO_TZ"
      @action="onAction"
    />
    <KunChatSelectionBar :visible="selecting" :count="selected.length" @close="stop" @action="onBar">
      <KunChatComposer :users="demoUsers" />
    </KunChatSelectionBar>
  </div>
</template>
