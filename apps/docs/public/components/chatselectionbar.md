# ChatSelectionBar (多选操作栏)

> 消息多选时的操作栏:已选数量、关闭、复制 / 转发 / 删除或自己的操作,从边缘滑上来盖住它包着的输入区或会话头部,下面的草稿保持原样。

## 示例

### Basic.vue

```vue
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
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `actions` | `(KunChatMessageMenuItem \| KunChatSelectionActionKey)[]` | `["copy", "forward", "delete"]` | The buttons, in order: built-in keys, or items of your own. |
| `count` | `number` | `0` | How many messages are selected. At 0 the actions are disabled. |
| `placement` | `"top" \| "bottom"` | `"bottom"` | The edge the bar slides in from: `bottom` over the composer, `top` over the header. |
| `visible` | `boolean` | `false` | Whether the bar is up. While it is, what it covers is inert. |

## Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `action` | `key: string` | An action was chosen: a built-in key or one of your own items' keys. |
| `close` | — | The × was clicked, or Escape pressed: leave selection mode. |

## Slots

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `#actions` | `{ count: number; }` | Replaces the action buttons. |
| `#default` | `any` | What the bar covers while it is up: the composer or the header. |

---
本页来源 · KunUI · https://ui.kungal.com/components/chatselectionbar
