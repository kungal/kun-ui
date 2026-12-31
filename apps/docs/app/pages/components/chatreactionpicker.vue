<script setup lang="ts">
import Basic from '~/examples/chatreactionpicker/Basic.vue'
import BasicSrc from '~/examples/chatreactionpicker/Basic.vue?raw'
import Categories from '~/examples/chatreactionpicker/Categories.vue'
import CategoriesSrc from '~/examples/chatreactionpicker/Categories.vue?raw'
import meta from '~/generated/component-meta.json'
</script>

<template>
  <article class="mx-auto max-w-3xl">
    <DocTitle />
    <DocIntro />

    <h2 class="mt-10 mb-1 text-xl font-semibold">基础用法</h2>
    <p class="text-foreground-muted mb-2 text-sm">
      和 <code>KunReaction</code> 不同:那是一个点赞开关,这是一套词表里选一个。方向键在网格里移动。
    </p>
    <Demo title="Basic.vue" :source="BasicSrc"><Basic /></Demo>

    <h2 class="mt-8 mb-1 text-xl font-semibold">分类与搜索</h2>
    <p class="text-foreground-muted mb-2 text-sm">
      选项带上 <code>category</code> 后,选择器有了分类标签、搜索和「最近使用」,适合几百个表情的完整词表:
      只有视口附近的几行在 DOM 里;给了 <code>still_url</code> 时先显示静态图,指到或选中的那一个才加载动图。
    </p>
    <Demo title="Categories.vue" :source="CategoriesSrc"><Categories /></Demo>

    <h2 class="mt-10 mb-1 text-xl font-semibold">属性</h2>
    <PropsTable :rows="meta.KunChatReactionPicker.props" />
    <EventsTable :rows="meta.KunChatReactionPicker.events" />
    <SlotsTable :rows="meta.KunChatReactionPicker.slots" />
  </article>
</template>
