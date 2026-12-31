import type { App, Plugin, Component } from 'vue'
import { KUN_COMPONENT_NAMES, type KunComponentName } from './componentNames'
import KunAccordion from './components/Accordion.vue'
import KunAccordionItem from './components/AccordionItem.vue'
import KunAlertProvider from './components/AlertProvider.vue'
import KunAutocomplete from './components/Autocomplete.vue'
import KunAvatar from './components/Avatar.vue'
import KunAvatarGroup from './components/AvatarGroup.vue'
import KunBadge from './components/Badge.vue'
import KunBanner from './components/Banner.vue'
import KunBrand from './components/Brand.vue'
import KunButton from './components/Button.vue'
import KunButtonGroup from './components/ButtonGroup.vue'
import KunCard from './components/Card.vue'
import KunCarousel from './components/Carousel.vue'
import KunCarouselItem from './components/CarouselItem.vue'
import KunChatBubble from './components/ChatBubble.vue'
import KunChatComposer from './components/ChatComposer.vue'
import KunChatConversationItem from './components/ChatConversationItem.vue'
import KunChatHeader from './components/ChatHeader.vue'
import KunChatLayout from './components/ChatLayout.vue'
import KunChatMessageList from './components/ChatMessageList.vue'
import KunChatMessageMenu from './components/ChatMessageMenu.vue'
import KunChatPinnedBar from './components/ChatPinnedBar.vue'
import KunChatReactionPicker from './components/ChatReactionPicker.vue'
import KunChatRequestBar from './components/ChatRequestBar.vue'
import KunChatSelectionBar from './components/ChatSelectionBar.vue'
import KunChatText from './components/ChatText.vue'
import KunChatTyping from './components/ChatTyping.vue'
import KunCheckBox from './components/CheckBox.vue'
import KunCheckBoxGroup from './components/CheckBoxGroup.vue'
import KunChip from './components/Chip.vue'
import KunCommandPalette from './components/CommandPalette.vue'
import KunCommandSearch from './components/CommandSearch.vue'
import KunContent from './components/Content.vue'
import KunContextMenu from './components/ContextMenu.vue'
import KunDatePicker from './components/DatePicker.vue'
import KunCopy from './components/Copy.vue'
import KunDivider from './components/Divider.vue'
import KunNavItem from './components/NavItem.vue'
import KunDropdown from './components/Dropdown.vue'
import KunDrawer from './components/Drawer.vue'
import KunFadeCard from './components/FadeCard.vue'
import KunFileInput from './components/FileInput.vue'
import KunHeader from './components/Header.vue'
import KunHoverCard from './components/HoverCard.vue'
import KunIcon from './components/Icon.vue'
import KunImage from './components/Image.vue'
import KunImageNative from './components/ImageNative.vue'
import KunInfo from './components/Info.vue'
import KunInput from './components/Input.vue'
import KunKbd from './components/Kbd.vue'
import KunLightbox from './components/Lightbox.vue'
import KunLightboxGallery from './components/LightboxGallery.vue'
import KunLightboxGalleryItem from './components/LightboxGalleryItem.vue'
import KunLink from './components/Link.vue'
import KunLoli from './components/Loli.vue'
import KunLoliProvider from './components/LoliProvider.vue'
import KunLoading from './components/Loading.vue'
import KunMarkdown from './components/Markdown.vue'
import KunMessageProvider from './components/MessageProvider.vue'
import KunModal from './components/Modal.vue'
import KunNull from './components/Null.vue'
import KunNumberInput from './components/NumberInput.vue'
import KunPagination from './components/Pagination.vue'
import KunPinInput from './components/PinInput.vue'
import KunPopover from './components/Popover.vue'
import KunProgress from './components/Progress.vue'
import KunRadioGroup from './components/RadioGroup.vue'
import KunRating from './components/Rating.vue'
import KunReaction from './components/Reaction.vue'
import KunSelect from './components/Select.vue'
import KunShatter from './components/Shatter.vue'
import KunRipple from './components/Ripple.vue'
import KunScrollShadow from './components/ScrollShadow.vue'
import KunSkeleton from './components/Skeleton.vue'
import KunSkeletonSwap from './components/SkeletonSwap.vue'
import KunSlider from './components/Slider.vue'
import KunSplitPane from './components/SplitPane.vue'
import KunSteps from './components/Steps.vue'
import KunSwitch from './components/Switch.vue'
import KunTab from './components/Tab.vue'
import KunTabPanel from './components/TabPanel.vue'
import KunTabPanels from './components/TabPanels.vue'
import KunTagInput from './components/TagInput.vue'
import KunText from './components/Text.vue'
import KunTextarea from './components/Textarea.vue'
import KunTimeline from './components/Timeline.vue'
import KunTimelineItem from './components/TimelineItem.vue'
import KunTooltip from './components/Tooltip.vue'
import KunUpload from './components/Upload.vue'
import KunUserChip from './components/UserChip.vue'

// Components — import individually for tree-shaking, or register them all
// globally with the KunUI plugin (below).
export {
  KunAccordion,
  KunAccordionItem,
  KunAlertProvider,
  KunAutocomplete,
  KunAvatar,
  KunAvatarGroup,
  KunBadge,
  KunBanner,
  KunBrand,
  KunButton,
  KunButtonGroup,
  KunCard,
  KunCarousel,
  KunCarouselItem,
  KunChatBubble,
  KunChatComposer,
  KunChatConversationItem,
  KunChatHeader,
  KunChatLayout,
  KunChatMessageList,
  KunChatMessageMenu,
  KunChatPinnedBar,
  KunChatReactionPicker,
  KunChatRequestBar,
  KunChatSelectionBar,
  KunChatText,
  KunChatTyping,
  KunCheckBox,
  KunCheckBoxGroup,
  KunChip,
  KunCommandPalette,
  KunCommandSearch,
  KunContent,
  KunContextMenu,
  KunCopy,
  KunDatePicker,
  KunDivider,
  KunDrawer,
  KunDropdown,
  KunFadeCard,
  KunFileInput,
  KunHeader,
  KunHoverCard,
  KunIcon,
  KunImage,
  KunImageNative,
  KunInfo,
  KunInput,
  KunKbd,
  KunLightbox,
  KunLightboxGallery,
  KunLightboxGalleryItem,
  KunLink,
  KunLoading,
  KunLoli,
  KunLoliProvider,
  KunMarkdown,
  KunMessageProvider,
  KunModal,
  KunNavItem,
  KunNull,
  KunNumberInput,
  KunPagination,
  KunPinInput,
  KunPopover,
  KunProgress,
  KunRadioGroup,
  KunRating,
  KunReaction,
  KunRipple,
  KunScrollShadow,
  KunSelect,
  KunShatter,
  KunSkeleton,
  KunSkeletonSwap,
  KunSlider,
  KunSplitPane,
  KunSteps,
  KunSwitch,
  KunTab,
  KunTabPanel,
  KunTabPanels,
  KunTagInput,
  KunText,
  KunTextarea,
  KunTimeline,
  KunTimelineItem,
  KunTooltip,
  KunUpload,
  KunUserChip,
}

// Config + composables
export {
  useKunUIConfig,
  provideKunUIConfig,
  installKunUIConfig,
  KUN_UI_DEFAULT_CONFIG,
  type KunUIConfig,
} from './config/useKunUIConfig'
// Locale — KunUI's own strings. `zh-CN` is the built-in default; every other
// locale is its own entry point (`@kungal/ui-vue/locale/en`) so only the one
// you import is bundled.
export {
  useKunLocale,
  translateKunMessage,
  type KunTranslate,
} from './locale/useKunLocale'
export {
  defineKunLocale,
  type KunLocale,
  type KunMessages,
  type KunMessagePath,
} from './locale/types'
export { default as kunLocaleZhCN } from './locale/zh-CN'
export { useResolvedRounded } from './composables/useResolvedRounded'
export { useRipple, type RippleType } from './composables/useRipple'
export { useKunUniqueId } from './composables/useKunUniqueId'
// The platform KunKbd renders shortcuts for, and the one-line formatter menus
// use — for an app that shows a shortcut in its own markup or a `title`.
export { useKunShortcutPlatform } from './composables/useKunShortcutPlatform'
export { formatKunShortcut, type KunShortcutPlatform } from '@kungal/ui-core'
export {
  useKunPointerMenu,
  type KunPointerMenu,
  type KunPointerMenuOptions,
} from './composables/useKunPointerMenu'
export {
  useKunCopy,
  type KunCopyMessages,
} from './composables/useKunCopy'
export { useSpoilerContent } from './composables/useSpoilerContent'
// Who is typing and the sentence for it, with the 6 s expiry — what
// KunChatTyping, KunChatHeader and KunChatConversationItem show.
export {
  useKunChatTyping,
  type UseKunChatTypingSource,
} from './composables/useKunChatTyping'
export { useContentLightbox } from './composables/useContentLightbox'
export { useContentBlurUp } from './composables/useContentBlurUp'
// Refcounted body scroll-lock shared across overlays (Modal/Drawer/Lightbox
// use it internally); exported so apps can lock the body for their own overlays.
export { useBodyScrollLock } from './composables/useBodyScrollLock'
// Shared z-index allocator so the most-recently-opened overlay always stacks on
// top (Modal/Drawer use it); exported so apps can stack their own overlays on
// the same z-kun-modal layer.
export { useKunOverlayZIndex } from './composables/useKunOverlayZIndex'
// Answers platform close requests — Android's back button/gesture — so an
// overlay closes instead of the page navigating away (Modal/Drawer use it);
// exported so apps can give their own overlays the same behaviour.
export { useKunCloseRequest } from './composables/useKunCloseRequest'
// Drag-to-dismiss toward a sheet's own edge (Modal/Drawer use it); exported,
// with the coarse-pointer test it uses, so apps can put the gesture on their own.
export {
  useKunSwipeDismiss,
  isKunCoarsePointer,
  type KunSwipeDismissDirection,
  type UseKunSwipeDismissOptions,
} from './composables/useKunSwipeDismiss'
// Shared floating-ui setup (offset/flip/shift + transform-origin + optional
// arrow) used by every KunUI overlay; exported so apps can build their own.
export {
  useKunFloating,
  type UseKunFloatingOptions,
} from './composables/useKunFloating'
// Marks the page background `inert` while a modal overlay is open (refcounted).
export { useKunBackgroundInert } from './composables/useKunBackgroundInert'
// Lets a teleported floating panel be seen by the focus trap of the KunModal /
// KunDrawer it was opened from, instead of being treated as "outside" and
// having its focus stolen back. Every KunUI popup registers itself; exported so
// an app that teleports its own panel out of a modal can do the same.
export {
  useKunFloatingLayer,
  useKunFloatingLayerStack,
} from './composables/useKunFloatingLayer'
export {
  useFilePicker,
  type KunFilePickerOptions,
  type KunFilePickerReturn,
} from './composables/useFilePicker'
export { checkImageValid, resizeImage } from './utils/handleFileChange'
export { getRandomLoli, type KunLoliAsset } from './utils/loliAssets'

// Alert (confirm dialog) + Loli mascot — imperative triggers + read stores.
// Mount <KunAlertProvider/> and <KunLoliProvider/> once near your app root.
export {
  useKunAlert,
  useKunAlertState,
  type KunAlertOptions,
  type KunAlertType,
} from './composables/useKunAlert'
export { useKunLoliInfo, useKunLoliState } from './composables/useKunLoliInfo'
// Re-export framework-agnostic helpers consumers commonly reach for.
export { pickAvatarFallback, getRandomSticker, KUN_AVATAR_FALLBACK, decodeIfEncoded } from '@kungal/ui-core'
// The chat wire types and the composer's markdown pair (a draft is stored as
// `parseKunChatMarkdown(input)` and restored with `formatKunChatMarkdown`).
export {
  parseKunChatMarkdown,
  formatKunChatMarkdown,
  KUN_CHAT_TEXT_LIMIT,
  KUN_CHAT_ALBUM_LIMIT,
  KUN_CHAT_TYPING_INTERVAL,
  KUN_CHAT_TYPING_TIMEOUT,
} from '@kungal/ui-core'
export type {
  KunChatEntity,
  KunChatEntityType,
  KunChatMessage,
  KunChatMedia,
  KunChatPhoto,
  KunChatSticker,
  KunChatMediaType,
  KunChatReplyTo,
  KunChatReplyQuote,
  KunChatServiceAction,
  KunChatContext,
  KunChatReaction,
  KunChatReactionOption,
  KunChatMemberRole,
  KunChatForwardFrom,
  KunChatPoll,
  KunChatPollOption,
  KunChatSendStatus,
  KunChatUser,
  KunChatTypingEvent,
  KunChatFormattedText,
} from '@kungal/ui-core'

// Message (toast) system — imperative trigger + read store. Mount
// <KunMessageProvider/> once near your app root.
export {
  useKunMessage,
  useKunMessageState,
  type KunMessageType,
  type KunMessagePosition,
  type KunMessageOptions,
} from './composables/useKunMessage'

// Prop types. A wildcard, not a list: the hand-kept list had fallen 13 types
// behind (Steps, Timeline, Accordion, Carousel, Skeleton, TabPanel(s),
// KunCardPadding), and moyu's `import type { KunStepItem }` failed with TS2614
// on 2.49.0 — our own docs examples import it too, unchecked.
export type * from './components/types'

// User data model (lives in @kungal/ui-core; re-exported here for convenience).
export type { KunUser, KunAvatarDecoration } from '@kungal/ui-core'

// Typed as `Record<KunComponentName, …>` so this registry stays EXACTLY in sync
// with the single source (componentNames.ts): a missing or extra entry is a
// vue-tsc error, not a silent runtime "Failed to resolve component" downstream.
const components: Record<KunComponentName, Component> = {
  KunAccordion,
  KunAccordionItem,
  KunAlertProvider,
  KunAutocomplete,
  KunAvatar,
  KunAvatarGroup,
  KunBadge,
  KunBanner,
  KunBrand,
  KunButton,
  KunButtonGroup,
  KunCard,
  KunCarousel,
  KunCarouselItem,
  KunChatBubble,
  KunChatComposer,
  KunChatConversationItem,
  KunChatHeader,
  KunChatLayout,
  KunChatMessageList,
  KunChatMessageMenu,
  KunChatPinnedBar,
  KunChatReactionPicker,
  KunChatRequestBar,
  KunChatSelectionBar,
  KunChatText,
  KunChatTyping,
  KunCheckBox,
  KunCheckBoxGroup,
  KunChip,
  KunCommandPalette,
  KunCommandSearch,
  KunContent,
  KunContextMenu,
  KunCopy,
  KunDatePicker,
  KunDivider,
  KunDrawer,
  KunDropdown,
  KunFadeCard,
  KunFileInput,
  KunHeader,
  KunHoverCard,
  KunIcon,
  KunImage,
  KunImageNative,
  KunInfo,
  KunInput,
  KunKbd,
  KunLightbox,
  KunLightboxGallery,
  KunLightboxGalleryItem,
  KunLink,
  KunLoading,
  KunLoli,
  KunLoliProvider,
  KunMarkdown,
  KunMessageProvider,
  KunModal,
  KunNavItem,
  KunNull,
  KunNumberInput,
  KunPagination,
  KunPinInput,
  KunPopover,
  KunProgress,
  KunRadioGroup,
  KunRating,
  KunReaction,
  KunRipple,
  KunScrollShadow,
  KunSelect,
  KunShatter,
  KunSkeleton,
  KunSkeletonSwap,
  KunSlider,
  KunSplitPane,
  KunSteps,
  KunSwitch,
  KunTab,
  KunTabPanel,
  KunTabPanels,
  KunTagInput,
  KunText,
  KunTextarea,
  KunTimeline,
  KunTimelineItem,
  KunTooltip,
  KunUpload,
  KunUserChip,
}

// Vue plugin: `app.use(KunUI)` registers every component globally under its
// `Kun*` name, so templates can use `<KunButton>` without per-file imports
// (parity with the Nuxt-layer auto-import DX, but framework-native).
export const KunUI: Plugin = {
  install(app: App) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component)
    }
  },
}

// The component-name single source (consumed by the Nuxt layer + docs meta), and
// the `unplugin-vue-components` resolver for on-demand auto-import in Vite apps.
export { KUN_COMPONENT_NAMES, type KunComponentName } from './componentNames'
export { KunUIResolver, type KunUIResolverOptions } from './resolver'

export default KunUI
