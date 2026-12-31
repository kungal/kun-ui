<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  DEMO_TZ,
  ME,
  demoReactions,
  demoUsers,
  makeGroupConversation,
} from '~/utils/chatDemo'

// A group: names on the first message of each run, the avatar beside the last,
// service messages as centred pills. Click the pinned bar to jump to the
// pinned message and see it flash. The @ button goes through the messages that
// mention you (NextMoe: GET …/mentions), and is gone when none is left.
// `sender-tags` labels a member beside their name; a reaction few people chose
// shows who they are, and right-clicking a chip lists them.
const messages = ref(makeGroupConversation())
const pinned = computed(() => messages.value.filter((m) => m.pinned_at))
const list = ref<{ scrollToSeq: (seq: number) => boolean } | null>(null)
const mentions = ref(
  messages.value
    .filter((m) => m.entities.some((e) => e.type === 'mention' && e.user_id === ME))
    .map((m) => m.seq)
)
const tags = {
  '1002': { label: '日语校对', kind: 'member' as const },
  '1003': { label: '', kind: 'admin' as const },
  '1004': { label: '组长', kind: 'owner' as const },
}
const log = ref('')
const nextMention = () => {
  const seq = mentions.value.shift()
  if (seq) list.value?.scrollToSeq(seq)
}
</script>

<template>
  <div class="w-full border-default/20 flex h-[30rem] flex-col overflow-hidden rounded-kun-lg border">
    <KunChatPinnedBar :messages="pinned" @jump="(seq) => list?.scrollToSeq(seq)" />
    <KunChatMessageList
      ref="list"
      class="bg-default-100 flex-1"
      kind="group"
      :messages="messages"
      :users="demoUsers"
      :current-user-id="ME"
      :reaction-options="demoReactions"
      :time-zone="DEMO_TZ"
      :mention-count="mentions.length"
      :sender-tags="tags"
      @jump-mention="nextMention"
      @reaction-click="(m, d) => (log = `reaction-click → #${m.seq} ${d.reaction.reaction}`)"
      @forward-click="(from) => (log = `forward-click → 会话 ${from.conversation_id} #${from.seq}`)"
    />
    <p class="text-foreground-muted border-default/20 border-t px-3 py-1.5 text-xs">
      {{ log || '右键一个回应,或点「转发自」' }}
    </p>
  </div>
</template>
