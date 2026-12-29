---
"adire-ui-registry": minor
---

Image and Avatar now show a new photo after a failed one, and count an image that loaded before hydration as loaded. Image calls your `onLoad` and `onError` as well as its own, and forwards `ref` to the picture. Rename Image's `as` prop to `imageAs`, matching Avatar. Avatar adds `variant`, `fallback` and `onLoadingStatusChange`. The new `useImageLoadingStatus` hook tracks an image's status for your own components.
