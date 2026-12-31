<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  cn,
  kunChatUserColor,
  layoutKunChatAlbum,
  sliceKunChatEntities,
  type KunChatForwardFrom,
  type KunChatMessage,
  type KunChatPhoto,
  type KunChatSticker,
} from '@kungal/ui-core'
import KunIcon from './Icon.vue'
import KunImage from './Image.vue'
import KunLightbox from './Lightbox.vue'
import KunChatPoll from './ChatPoll.vue'
import KunChatReactionChips from './ChatReactionChips.vue'
import KunChatStatusIcon from './ChatStatusIcon.vue'
import KunChatText from './ChatText.vue'
import { useKunUIConfig } from '../config/useKunUIConfig'
import { useKunLocale } from '../locale/useKunLocale'
import {
  formatKunChatFullTime,
  formatKunChatTime,
  kunChatMediaIcon,
  kunChatMediaLabel,
  kunChatSafeUrl,
  kunChatServiceText,
  kunChatUserMap,
  resolveKunChatUser,
} from '../utils/chat'
import type { KunChatBubbleProps, KunChatReactionClickDetail, KunChatSenderTag } from './types'

// One message: text, photo, album or sticker, with its reply preview, context card,
// reactions and meta. A service message renders as a centred pill instead.
// Positioning in a row (left / right, avatar column) is the list's job.
defineOptions({ name: 'KunChatBubble' })

const props = withDefaults(defineProps<KunChatBubbleProps>(), {
  album: null,
  own: false,
  users: () => [],
  currentUserId: undefined,
  showSender: false,
  senderTag: null,
  position: 'single',
  status: undefined,
  reactionOptions: () => [],
  resolveMediaUrl: undefined,
  resolveMessage: undefined,
  timeZone: undefined,
  lightbox: true,
  disabled: false,
})

const emit = defineEmits<{
  /** The reply preview was clicked: jump to the replied-to message. */
  'reply-click': [seq: number]
  /** A reaction chip was clicked: the key to set, or null to remove the
   *  viewer's own. One reaction per person, so setting replaces. */
  react: [reaction: string | null]
  /** A reaction chip was right-clicked or long-pressed: show who reacted.
   *  Without a listener the browser's own menu, or the list's, opens. */
  'reaction-click': [detail: KunChatReactionClickDetail]
  /** "Forwarded from …" was clicked: open the original message, or the
   *  profile. */
  'forward-click': [from: KunChatForwardFrom, event: MouseEvent]
  /** An answer to a poll: the chosen option ids, empty to take it back. */
  vote: [message: KunChatMessage, optionIds: number[]]
  /** A result was clicked in a poll that is not anonymous: show who chose it. */
  'poll-voters': [message: KunChatMessage, optionId: number]
  /** The failed-status button was clicked. */
  retry: []
  /** A photo was clicked (index into the album). Fires with `lightbox` on
   *  as well. */
  'photo-click': [index: number]
  /** The sender's name was clicked. It links to the profile unless you call
   *  `event.preventDefault()`. */
  'user-click': [userId: string, event: MouseEvent]
  /** A mention in the text was clicked. */
  mention: [userId: string, event: MouseEvent]
  /** A link in the text or the context card was clicked. */
  link: [url: string, event: MouseEvent]
}>()

const config = useKunUIConfig()
const { t, locale } = useKunLocale()

const users = computed(() => kunChatUserMap(props.users))
const sender = computed(() => resolveKunChatUser(users.value, props.message.sender_id, t))
const isService = computed(() => props.message.kind === 'service')
const serviceText = computed(() =>
  isService.value
    ? kunChatServiceText(props.message, {
        users: users.value,
        currentUserId: props.currentUserId,
        t,
        locale: locale.code,
        resolveMessage: props.resolveMessage,
      })
    : ''
)

const profileHref = (id: string) => config.userLinkTemplate.replace('{id}', encodeURIComponent(id))
const linkBinding = (href: string) =>
  typeof config.linkComponent === 'string' ? { href } : { to: href }

const photos = computed(() =>
  (props.album?.length ? props.album : [props.message])
    .map((m) => m.media)
    .filter((m): m is KunChatPhoto => m?.type === 'photo')
)
const isAlbum = computed(() => photos.value.length > 1)

// Telegram draws a sticker without a bubble, its long side a fixed size
// (telegram-tt: 13rem desktop, 11rem mobile); 160 px is the smaller one the
// NextMoe sites asked for.
const STICKER_SIZE = 160
const sticker = computed(() => {
  const media = props.message.media
  if (media?.type !== 'sticker' || props.album?.length) return null
  const ratio = media.width > 0 && media.height > 0 ? media.width / media.height : 1
  return {
    media,
    width: Math.round(ratio >= 1 ? STICKER_SIZE : STICKER_SIZE * ratio),
    height: Math.round(ratio >= 1 ? STICKER_SIZE / ratio : STICKER_SIZE),
  }
})

const hasText = computed(() => !!props.message.text && !sticker.value)
const poll = computed(() => props.message.poll ?? null)
const mediaOnly = computed(() => photos.value.length > 0 && !hasText.value)

// A lone photo keeps its shape within bounds: at most 320 × 420 CSS px, at
// least 140 wide, with extreme ratios cropped rather than drawn as a sliver.
const PHOTO_MAX_W = 320
const PHOTO_MAX_H = 420
const PHOTO_MIN_W = 140
const single = computed(() => {
  const p = photos.value[0]
  if (!p || isAlbum.value) return null
  const natural = p.width > 0 && p.height > 0 ? p.width / p.height : 1
  const ratio = Math.min(Math.max(natural, 0.5), 2.4)
  let width = Math.min(PHOTO_MAX_W, p.width || PHOTO_MAX_W)
  if (width / ratio > PHOTO_MAX_H) width = PHOTO_MAX_H * ratio
  width = Math.round(Math.max(width, PHOTO_MIN_W))
  return { width, ratio }
})

const ALBUM_W = 320
const album = computed(() => {
  if (!isAlbum.value) return null
  const layout = layoutKunChatAlbum(photos.value.map((p) => ({ width: p.width, height: p.height })))
  const pct = (v: number, of: number) => `${(v / of) * 100}%`
  return {
    ratio: `${layout.width} / ${layout.height}`,
    tiles: layout.tiles.map((tile) => ({
      left: pct(tile.x, layout.width),
      top: pct(tile.y, layout.height),
      width: pct(tile.width, layout.width),
      height: pct(tile.height, layout.height),
    })),
  }
})

// Width is correctness here (a caption must wrap to the photo, not widen the
// bubble), so it is inline.
const bubbleStyle = computed(() => {
  if (single.value) return { width: `${single.value.width}px`, maxWidth: 'var(--kun-chat-bubble-max, 100%)' }
  if (album.value) return { width: `${ALBUM_W}px`, maxWidth: 'var(--kun-chat-bubble-max, 100%)' }
  if (poll.value) return { width: '20rem', maxWidth: 'var(--kun-chat-bubble-max, 85%)' }
  return undefined
})

const src = (p: KunChatPhoto | KunChatSticker, variant: 'preview' | 'original') =>
  props.resolveMediaUrl?.(p, variant) ?? p.url ?? ''

const lightboxOpen = ref(false)
const lightboxIndex = ref(0)
const lightboxImages = computed(() =>
  photos.value.map((p) => ({ src: src(p, 'original'), alt: t('chat.photoFrom', { name: sender.value.name }) }))
)
const openPhoto = (index: number) => {
  if (props.disabled) return
  emit('photo-click', index)
  if (!props.lightbox) return
  lightboxIndex.value = index
  lightboxOpen.value = true
}

// A group push goes to everyone unchanged, so its reply preview leaves out
// what the strictest member may not see; a target this viewer has loaded is one
// they may. Cut to the length the server cuts a preview to.
const PREVIEW_LENGTH = 120
const reply = computed(() => {
  const r = props.message.reply_to
  const target = r?.omitted && !r.deleted ? props.resolveMessage?.(r.seq) : undefined
  if (!r || !target) return r
  return {
    ...r,
    ...sliceKunChatEntities(target.text, target.entities, 0, PREVIEW_LENGTH),
    media_type: target.media?.type ?? null,
    omitted: false,
  }
})
// The preview the server embeds does not say its target is a poll.
const replyPoll = computed(() => !!reply.value && !!props.resolveMessage?.(reply.value.seq)?.poll)
const replySender = computed(() =>
  reply.value ? resolveKunChatUser(users.value, reply.value.sender_id, t) : null
)
const quote = computed(() => props.message.reply_quote)

const context = computed(() => {
  const c = props.message.context
  if (!c) return null
  const href = kunChatSafeUrl(c.url)
  let host = c.site
  try {
    if (href) host = new URL(href).host
  } catch {
    // keep the site key
  }
  return { ...c, href, host }
})

const instance = getCurrentInstance()
// Functions, read at render: neither is reactive, and `arrived` as a ref would
// render every bubble of a page twice.
const inspectable = () => !!instance?.vnode.props?.onReactionClick
let mounted = false
onMounted(() => (mounted = true))
const arrived = () => mounted

// The chips' row stays until the last chip has shrunk away.
const hasChips = ref(props.message.reactions.length > 0)
let chipsTimer: ReturnType<typeof setTimeout> | undefined
watch(
  () => props.message.reactions.length,
  (count) => {
    clearTimeout(chipsTimer)
    if (count) hasChips.value = true
    else chipsTimer = setTimeout(() => (hasChips.value = false), 150)
  }
)
onBeforeUnmount(() => clearTimeout(chipsTimer))

const NAME_COLORS = {
  primary: 'text-primary-text',
  secondary: 'text-secondary-text',
  success: 'text-success-text',
  warning: 'text-warning-text',
  danger: 'text-danger-text',
  info: 'text-info-text',
} as const
const nameClass = computed(() =>
  sender.value.deleted ? 'text-foreground-muted' : NAME_COLORS[kunChatUserColor(props.message.sender_id)]
)

const TAG_CLASS: Record<KunChatSenderTag['kind'], string> = {
  owner: 'text-warning-text',
  admin: 'text-success-text',
  member: 'text-foreground-muted',
}
const tag = computed(() => {
  const kind = props.message.sender_role ?? props.senderTag?.kind ?? 'member'
  const label =
    props.message.sender_tag ||
    props.senderTag?.label ||
    (kind === 'owner' ? t('chat.roleOwner') : kind === 'admin' ? t('chat.roleAdmin') : '')
  return label ? { label, class: TAG_CLASS[kind] } : null
})

const forward = computed(() => {
  const from = props.message.forward_from
  if (!from) return null
  const user = from.user_id ? users.value.get(from.user_id) : undefined
  const name = from.name || (user && !user.deleted ? user.name : '')
  return {
    from,
    text: name
      ? t('chat.forwardedFrom', { name })
      : from.user_id
        ? t('chat.forwardedFrom', { name: t('chat.deletedUser') })
        : t('chat.forwarded'),
    opens: !!from.user_id || (!!from.conversation_id && from.seq != null),
  }
})

const time = computed(() => formatKunChatTime(props.message.created_at, locale.code, props.timeZone))
const fullTime = computed(() =>
  formatKunChatFullTime(props.message.created_at, locale.code, props.timeZone)
)
const tick = computed(() => (props.status && props.status !== 'failed' ? props.status : null))

const named = computed(() => props.showSender && !props.own)
const headed = computed(() => named.value || !!forward.value || !!reply.value)
// A photo with nothing around it is its own bubble: no surface, no tail.
const bare = computed(
  () =>
    !!sticker.value ||
    (mediaOnly.value && !headed.value && !context.value)
)
const tail = computed(
  () => !bare.value && (props.position === 'last' || props.position === 'single')
)
// Corners on the sender's side shrink inside a run and vanish where the
// tail joins; the far side stays round.
const cornerClass = computed(() => {
  const p = props.position
  const near = {
    top: p === 'middle' || p === 'last',
    bottom: p === 'first' || p === 'middle',
  }
  if (props.own) {
    return cn(
      'rounded-kun-lg',
      near.top && 'rounded-tr-kun-sm',
      near.bottom && 'rounded-br-kun-sm',
      tail.value && 'rounded-br-none'
    )
  }
  return cn(
    'rounded-kun-lg',
    near.top && 'rounded-tl-kun-sm',
    near.bottom && 'rounded-bl-kun-sm',
    tail.value && 'rounded-bl-none'
  )
})

const surfaceClass = computed(() =>
  props.own ? 'bg-primary-100 fill-primary-100' : 'bg-content1 fill-content1'
)
const metaClass = computed(() => (props.own ? 'text-primary-text' : 'text-foreground-muted'))
// A sticker keeps what surrounds it — sender, reply, context card — on small
// cards of their own, above and below the sticker.
const stickerCardClass = computed(() =>
  cn(
    'relative min-w-0 max-w-[min(100%,18rem)] rounded-kun-lg pb-1.5',
    surfaceClass.value,
    !props.own && 'shadow-kun-sm'
  )
)
// The time over a photo sits on its own scrim, and the photo under it is often a
// white screenshot: white on black/45 over white is 3.35:1, and /55 is the least
// that clears 4.5:1 over any image.
const mediaMetaClass =
  'pointer-events-none absolute right-1.5 bottom-1.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-1.5 py-px text-[11px] text-white [:where(&)_*]:text-inherit'
</script>

<template>
  <div v-if="isService" class="flex justify-center px-2">
    <span
      class="bg-default/25 text-foreground/80 max-w-full rounded-full px-3 py-1 text-center text-xs font-medium"
      :style="{ overflowWrap: 'anywhere' }"
    >
      {{ serviceText }}
    </span>
  </div>

  <div
    v-else
    :class="
      cn(
        'kun-chat-bubble relative w-fit min-w-0 max-w-[min(85%,34rem)] text-[0.9375rem] leading-5',
        !bare && surfaceClass,
        !bare && !own && 'shadow-kun-sm',
        sticker ? cn('flex flex-col gap-1', own ? 'items-end' : 'items-start') : cornerClass
      )
    "
    :style="bubbleStyle"
    :data-own="own || undefined"
  >
    <span v-if="!showSender" class="sr-only">
      {{ t('chat.senderPrefix', { name: own ? t('chat.you') : sender.name }) }}
    </span>

    <div
      v-if="!sticker || headed"
      :class="sticker ? stickerCardClass : 'contents'"
    >
    <!-- Sender (group chats, first of a run) -->
    <div
      v-if="named"
      :class="cn('flex min-w-0 items-baseline gap-3 px-3 pt-1.5 text-sm font-semibold', mediaOnly && 'pb-1')"
    >
      <span v-if="sender.deleted" :class="cn('truncate', nameClass)">{{ sender.name }}</span>
      <component
        :is="config.linkComponent"
        v-else
        v-bind="linkBinding(profileHref(sender.id))"
        :class="cn('truncate hover:underline', nameClass)"
        @click.capture="(e: MouseEvent) => emit('user-click', sender.id, e)"
      >
        {{ sender.name }}
      </component>
      <span
        v-if="tag"
        :class="cn('ml-auto max-w-[45%] shrink-0 truncate text-xs font-normal', tag.class)"
      >{{ tag.label }}</span>
    </div>

    <!-- Forwarded from -->
    <component
      :is="forward.opens ? 'button' : 'div'"
      v-if="forward"
      :type="forward.opens ? 'button' : undefined"
      :disabled="forward.opens ? disabled : undefined"
      :class="
        cn(
          'flex max-w-full min-w-0 items-center gap-1 px-3 pt-1.5 text-left text-sm font-medium text-primary-text [:where(&)_*]:text-inherit',
          named && 'pt-0.5',
          mediaOnly && 'pb-1',
          forward.opens && 'hover:underline'
        )
      "
      :title="forward.from.sent_at ? formatKunChatFullTime(forward.from.sent_at, locale.code, timeZone) : undefined"
      @click="(e: MouseEvent) => forward?.opens && emit('forward-click', forward.from, e)"
    >
      <KunIcon name="lucide:forward" class="text-xs" />
      <span class="truncate">{{ forward.text }}</span>
    </component>

    <!-- Reply preview -->
    <button
      v-if="reply"
      type="button"
      :disabled="disabled"
      :class="
        cn(
          'mx-2 mt-1.5 flex w-[calc(100%-1rem)] min-w-0 flex-col items-start gap-px rounded-kun-sm border-l-[3px] border-primary py-1 pr-2 pl-2 text-left text-sm transition-colors',
          own ? 'bg-primary-200/60 hover:bg-primary-200' : 'bg-primary/10 hover:bg-primary/15',
          mediaOnly && 'mb-1'
        )
      "
      @click="emit('reply-click', reply.seq)"
    >
      <span class="flex max-w-full items-center gap-1 font-semibold text-primary-text">
        <KunIcon v-if="quote" name="lucide:quote" class="shrink-0 text-xs" />
        <span class="truncate">{{ replySender?.name }}</span>
      </span>
      <span v-if="reply.deleted" class="text-foreground-muted italic">
        {{ t('chat.deletedMessage') }}
      </span>
      <span v-else-if="reply.omitted" class="text-foreground-muted italic">
        {{ t('chat.omittedMessage') }}
      </span>
      <span v-else class="text-foreground/80 block max-w-full truncate [:where(&)_*]:text-inherit">
        <KunIcon v-if="replyPoll" name="lucide:chart-column" class="mr-1 text-xs" />
        <KunChatText
          v-if="quote || reply.text"
          :text="quote ? quote.text : reply.text"
          :entities="quote ? quote.entities : reply.entities"
          preview
        />
        <span v-else class="inline-flex items-center gap-1">
          <KunIcon :name="kunChatMediaIcon(reply.media_type ? { type: reply.media_type } : null)" class="text-xs" />
          {{ kunChatMediaLabel(reply.media_type ? { type: reply.media_type } : null, t) }}
        </span>
      </span>
    </button>
    </div>

    <!-- A sticker: no bubble, the meta on its corner -->
    <div
      v-if="sticker"
      class="relative shrink-0 overflow-hidden rounded-kun-md"
      :style="{ width: `${sticker.width}px`, height: `${sticker.height}px` }"
    >
      <KunImage
        :src="src(sticker.media, 'preview')"
        :thumbhash="sticker.media.thumbhash ?? undefined"
        :aspect-ratio="`${sticker.width} / ${sticker.height}`"
        :width="sticker.width"
        :height="sticker.height"
        :skeleton="false"
        object-fit="contain"
        :alt="t('chat.sticker')"
        class-name="block size-full"
        image-class-name="block size-full object-contain"
        draggable="false"
      />
      <span :class="mediaMetaClass">
        <span v-if="message.expires_at" role="img" :aria-label="t('chat.expires')" class="inline-flex">
          <KunIcon name="lucide:timer" />
        </span>
        <time :datetime="message.created_at" :title="fullTime">{{ time }}</time>
        <KunChatStatusIcon v-if="own && tick" :status="tick" class="text-xs" />
      </span>
    </div>

    <!-- A single photo -->
    <div
      v-if="single"
      :class="
        cn(
          'relative overflow-hidden',
          headed ? 'mx-1 mt-1 rounded-kun-md' : cornerClass,
          hasText && !headed && 'rounded-b-none'
        )
      "
    >
      <button
        type="button"
        class="block w-full cursor-zoom-in"
        :aria-label="t('chat.photoFrom', { name: sender.name })"
        @click="openPhoto(0)"
      >
        <KunImage
          :src="src(photos[0]!, 'preview')"
          :thumbhash="photos[0]!.thumbhash ?? undefined"
          :aspect-ratio="String(single.ratio)"
          :width="photos[0]!.width"
          :height="photos[0]!.height"
          alt=""
          class-name="block w-full"
        />
      </button>
      <span
        v-if="mediaOnly && !hasChips"
        :class="mediaMetaClass"
      >
        <span v-if="message.expires_at" role="img" :aria-label="t('chat.expires')" class="inline-flex">
          <KunIcon name="lucide:timer" />
        </span>
        <span v-if="message.edited_at">{{ t('chat.edited') }}</span>
        <time :datetime="message.created_at" :title="fullTime">{{ time }}</time>
        <KunChatStatusIcon v-if="tick" :status="tick" class="text-xs" />
      </span>
    </div>

    <!-- An album -->
    <div
      v-if="album"
      :class="
        cn(
          'relative overflow-hidden',
          headed ? 'mx-1 mt-1 rounded-kun-md' : cornerClass,
          hasText && !headed && 'rounded-b-none'
        )
      "
      :style="{ aspectRatio: album.ratio }"
    >
      <button
        v-for="(tile, i) in album.tiles"
        :key="i"
        type="button"
        class="absolute cursor-zoom-in overflow-hidden"
        :style="tile"
        :aria-label="t('chat.photoFrom', { name: sender.name })"
        @click="openPhoto(i)"
      >
        <KunImage
          :src="src(photos[i]!, 'preview')"
          :thumbhash="photos[i]!.thumbhash ?? undefined"
          alt=""
          class-name="size-full"
          image-class-name="size-full object-cover"
        />
      </button>
      <span
        v-if="mediaOnly && !hasChips"
        :class="mediaMetaClass"
      >
        <span v-if="message.expires_at" role="img" :aria-label="t('chat.expires')" class="inline-flex">
          <KunIcon name="lucide:timer" />
        </span>
        <time :datetime="message.created_at" :title="fullTime">{{ time }}</time>
        <KunChatStatusIcon v-if="tick" :status="tick" class="text-xs" />
      </span>
    </div>

    <!-- Cross-site context card -->
    <div v-if="context" :class="sticker ? stickerCardClass : 'contents'">
    <component
      :is="context.href ? 'a' : 'div'"
      :href="context.href ?? undefined"
      :target="context.href ? '_blank' : undefined"
      :rel="context.href ? 'noopener noreferrer' : undefined"
      :class="
        cn(
          'mx-2 mt-1.5 flex min-w-0 flex-col rounded-kun-sm border border-default/30 px-2.5 py-1.5 text-sm transition-colors',
          context.href && 'hover:bg-default/10'
        )
      "
      @click="(e: MouseEvent) => context?.href && emit('link', context.href, e)"
    >
      <span class="text-foreground-muted flex items-center gap-1 text-xs">
        <KunIcon name="lucide:external-link" class="shrink-0" />
        <span class="truncate">{{ context.host }}</span>
      </span>
      <span class="truncate font-medium">{{ context.title }}</span>
    </component>
    </div>

    <!-- Text, with the meta tucked into its last line -->
    <div v-if="hasText" :class="cn('relative px-3 pt-1.5', poll ? 'pb-0.5' : 'pb-1.5')">
      <KunChatText
        :text="message.text"
        :entities="message.entities"
        :class="cn('inline', poll && 'font-semibold')"
        @mention="(id, e) => emit('mention', id, e)"
        @link="(url, e) => emit('link', url, e)"
      />
      <!-- An invisible twin of the meta at the end of the text reserves its
           room on the last line; the real one sits in the corner over it. -->
      <span
        v-if="!hasChips && !poll"
        aria-hidden="true"
        class="invisible ml-2 inline-flex items-center gap-1 text-[11px]"
      >
        <KunIcon v-if="message.expires_at" name="lucide:timer" />
        <span v-if="message.edited_at">{{ t('chat.edited') }}</span>
        <span>{{ time }}</span>
        <KunIcon v-if="own && status" name="lucide:check-check" class="text-sm" />
      </span>
    </div>

    <KunChatPoll
      v-if="poll"
      :poll="poll"
      :tinted="own"
      :disabled="disabled || message.seq <= 0"
      @vote="(ids) => emit('vote', message, ids)"
      @voters="(id) => emit('poll-voters', message, id)"
    >
      <span
        v-if="!hasChips"
        :class="cn('ml-auto inline-flex items-center gap-1 text-[11px] [:where(&)_*]:text-inherit', metaClass)"
      >
        <span v-if="message.expires_at" role="img" :aria-label="t('chat.expires')" class="inline-flex">
          <KunIcon name="lucide:timer" />
        </span>
        <span v-if="message.edited_at">{{ t('chat.edited') }}</span>
        <time :datetime="message.created_at" :title="fullTime">{{ time }}</time>
        <KunChatStatusIcon v-if="own && tick" :status="tick" class="text-sm" />
      </span>
    </KunChatPoll>

    <KunChatReactionChips
      v-if="hasChips"
      :reactions="message.reactions"
      :options="reactionOptions"
      :users="users"
      :current-user-id="currentUserId"
      :tinted="own && !sticker"
      :disabled="disabled"
      :arrived="arrived()"
      :inspectable="inspectable()"
      :class="cn(sticker ? 'max-w-[min(100%,18rem)]' : 'px-2 pb-1.5', !hasText && !sticker && 'pt-1.5')"
      @react="(r) => emit('react', r)"
      @inspect="(detail) => emit('reaction-click', detail)"
    >
      <span v-if="!sticker" key="meta" :class="cn('ml-auto inline-flex items-center gap-1 pl-1 text-[11px] [:where(&)_*]:text-inherit', metaClass)">
        <span v-if="message.expires_at" role="img" :aria-label="t('chat.expires')" class="inline-flex">
          <KunIcon name="lucide:timer" />
        </span>
        <span v-if="message.edited_at">{{ t('chat.edited') }}</span>
        <time :datetime="message.created_at" :title="fullTime">{{ time }}</time>
        <KunChatStatusIcon v-if="own && tick" :status="tick" class="text-sm" />
      </span>
    </KunChatReactionChips>

    <!-- Meta in the corner, over the reserved room -->
    <span
      v-if="hasText && !hasChips && !poll"
      :class="cn('absolute right-2.5 bottom-1.5 inline-flex items-center gap-1 text-[11px] [:where(&)_*]:text-inherit', metaClass)"
    >
      <span v-if="message.expires_at" role="img" :aria-label="t('chat.expires')" class="inline-flex">
        <KunIcon name="lucide:timer" />
      </span>
      <span v-if="message.edited_at">{{ t('chat.edited') }}</span>
      <time :datetime="message.created_at" :title="fullTime">{{ time }}</time>
      <KunChatStatusIcon v-if="own && tick" :status="tick" class="text-sm" />
    </span>

    <button
      v-if="own && status === 'failed'"
      type="button"
      class="text-danger absolute -left-8 bottom-0 inline-flex size-6 items-center justify-center rounded-full bg-content1 shadow-kun-sm"
      :aria-label="t('chatStatus.failed')"
      :title="t('chatStatus.failed')"
      @click="emit('retry')"
    >
      <KunIcon name="lucide:circle-alert" class="text-base" />
    </button>

    <!-- Tail -->
    <svg
      v-if="tail"
      aria-hidden="true"
      viewBox="0 0 7 17"
      :class="cn('absolute bottom-0 h-[17px] w-[7px]', own ? '-right-[6px]' : '-left-[6px] -scale-x-100')"
    >
      <path d="M6 17H0V0c.193 2.84.876 5.767 2.05 8.782.904 2.325 2.446 4.485 4.625 6.48A1 1 0 016 17z" />
    </svg>

    <KunLightbox
      v-if="lightbox && photos.length"
      v-model:is-open="lightboxOpen"
      :images="lightboxImages"
      :initial-index="lightboxIndex"
    />
  </div>
</template>
