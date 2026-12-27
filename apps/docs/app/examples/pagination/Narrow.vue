<script setup lang="ts">
import { ref } from 'vue'
const topics = ref(120)
const comments = ref(2)
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-4">
    <KunPagination v-model:current-page="topics" :total-page="1280" />
    <KunPagination v-model:current-page="comments" :total-page="5" />
  </div>
</template>
