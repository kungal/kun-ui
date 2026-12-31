<script setup lang="ts">
import Basic from '~/examples/chatselectionbar/Basic.vue'
import BasicSrc from '~/examples/chatselectionbar/Basic.vue?raw'
import meta from '~/generated/component-meta.json'
</script>

<template>
  <article class="mx-auto max-w-3xl">
    <DocTitle />
    <DocIntro />

    <h2 class="mt-10 mb-1 text-xl font-semibold">基础用法</h2>
    <p class="text-foreground-muted mb-2 text-sm">
      把输入区(或会话头部,配 <code>placement="top"</code>)包在里面,选择模式下它从边缘滑上来盖住。
      和 <code>KunChatMessageList</code> 的 <code>selecting</code> 一起用,见那一页的「多选」。
    </p>
    <Demo title="Basic.vue" :source="BasicSrc"><Basic /></Demo>

    <h2 class="mt-10 mb-1 text-xl font-semibold">属性</h2>
    <PropsTable :rows="meta.KunChatSelectionBar.props" />
    <EventsTable :rows="meta.KunChatSelectionBar.events" />
    <SlotsTable :rows="meta.KunChatSelectionBar.slots" />
  </article>
</template>
