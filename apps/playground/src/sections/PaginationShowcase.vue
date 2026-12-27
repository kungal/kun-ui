<script setup lang="ts">
import { ref } from 'vue'

const width = ref(360)
const wide = ref(10)
const long = ref(120)
const mid = ref(8)
const few = ref(2)
const loading = ref(false)
</script>

<template>
  <section id="pagination" class="flex scroll-mt-24 flex-col gap-5">
    <h2 class="text-lg font-semibold">Pagination</h2>

    <KunPagination v-model:current-page="wide" :total-page="20" />

    <div class="flex max-w-md flex-col gap-3">
      <KunSlider v-model="width" :min="240" :max="1000" :step="10" label="Container width" show-value />
      <KunSwitch v-model="loading" label="Loading" />
    </div>

    <div class="flex max-w-full flex-col gap-4" :style="{ width: `${width}px` }">
      <KunCard bordered padding="md">
        <KunPagination v-model:current-page="long" :total-page="1280" :is-loading="loading" />
      </KunCard>
      <KunCard bordered padding="md">
        <KunPagination v-model:current-page="mid" :total-page="20" :is-loading="loading" />
      </KunCard>
      <KunCard bordered padding="md">
        <KunPagination v-model:current-page="few" :total-page="5" :is-loading="loading" />
      </KunCard>
    </div>
  </section>
</template>
