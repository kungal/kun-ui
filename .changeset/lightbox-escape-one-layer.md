---
'@kungal/ui-vue': patch
---

Escape in a KunLightbox opened from inside a KunDrawer or KunModal now closes only the viewer. Before, one press closed the viewer and the drawer or modal under it. A second Escape closes the outer layer. No API change, and nothing to do on your side.

- **Cause.** KunLightbox is a native `<dialog>` in the browser's top layer, and it was not part of the stack that tells KunDrawer and KunModal which overlay is on top. The one underneath still counted itself as topmost and answered the key first. The viewer now takes a place in that stack from the moment it opens until the dialog's `close` event.
- **Affected.** KunLightbox, KunLightboxGallery and the image viewer in KunContent, on desktop Chromium and Firefox. The viewer's close button was not affected.
- **`useKunOverlayZIndex`.** If you build your own overlay on this composable, its `isTopmost` is now `false` while a KunLightbox is open above it.
