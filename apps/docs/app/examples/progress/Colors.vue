<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <KunProgress :value="60" color="default" aria-label="上传进度" />
    <KunProgress :value="60" color="primary" aria-label="上传进度" />
    <KunProgress :value="60" color="secondary" aria-label="上传进度" />
    <KunProgress :value="60" color="success" aria-label="上传进度" />
    <KunProgress :value="60" color="warning" aria-label="上传进度" />
    <KunProgress :value="60" color="danger" aria-label="上传进度" />
    <KunProgress :value="60" color="info" aria-label="上传进度" />
  </div>
</template>
