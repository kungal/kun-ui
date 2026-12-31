<script setup lang="ts">
import { ref } from 'vue'
import type { KunChatMessage } from '@kungal/ui-vue'
import { DEMO_TZ, ME, demoMessage, demoTime, demoUsers } from '~/utils/chatDemo'

// `vote` only reports the answer: the site sends it and puts the poll the
// server returns back on the message. An empty list takes the answer back.
const messages = ref([
  demoMessage('1002', demoTime(0, '20:10'), '周六的语音会几点开始?', {
    poll: {
      options: [
        { id: 0, text: '晚上八点', votes: 7 },
        { id: 1, text: '晚上九点', votes: 4 },
        { id: 2, text: '来不了,听录音就好', votes: 1 },
      ],
      total_voters: 12,
      multiple: false,
      anonymous: false,
      closes_at: null,
      closed: false,
      chosen: [],
    },
  }),
  demoMessage(ME, demoTime(0, '20:12'), '下一部想翻译哪几部?', {
    poll: {
      options: [
        { id: 0, text: '星空鉄道とシロの旅', votes: 5 },
        { id: 1, text: '同社的前作', votes: 3 },
        { id: 2, text: '都行', votes: 0 },
      ],
      total_voters: 6,
      multiple: true,
      anonymous: true,
      closes_at: null,
      closed: false,
      chosen: [],
    },
  }),
])
const log = ref('')

const vote = (message: KunChatMessage, ids: number[]) => {
  const i = messages.value.findIndex((m) => m.id === message.id)
  const poll = message.poll!
  messages.value[i] = {
    ...message,
    poll: {
      ...poll,
      chosen: ids,
      total_voters: poll.total_voters - Number(poll.chosen.length > 0) + Number(ids.length > 0),
      options: poll.options.map((o) => ({
        ...o,
        votes: o.votes - Number(poll.chosen.includes(o.id)) + Number(ids.includes(o.id)),
      })),
    },
  }
}
</script>

<template>
  <div class="bg-default-100 flex w-full flex-col gap-3 rounded-kun-lg p-3">
    <div v-for="m in messages" :key="m.id" :class="['flex', m.sender_id === ME && 'justify-end']">
      <KunChatBubble
        :message="m"
        :own="m.sender_id === ME"
        :users="demoUsers"
        :time-zone="DEMO_TZ"
        @vote="vote"
        @poll-voters="(_, id) => (log = `poll-voters → 选项 ${id}`)"
      />
    </div>
    <code class="text-foreground-muted text-xs">{{ log || '投票后点一个结果' }}</code>
  </div>
</template>
