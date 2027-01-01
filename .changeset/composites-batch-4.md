---
"adire-ui-registry": minor
---

Tabs, TabsNav, SegmentedControl and Toast get their full pass.

- Tabs and TabsNav add a `pills` look (`variant`, `TABS_VARIANTS`), and a row that overflows fades at its edges. Tabs adds `lazy` panels, keeps a Tab stop when `value` matches no tab, and builds ids from its own id and each tab's place, so a value with a space works.
- SegmentedControl's `name` is optional, ids no longer come from values, and it adds `orientation` and `readOnly`.
- Toast adds `toast.update`, `toast.promise` and a per-toast `onOpenChange`. Closing a toast, by its button, `toast.dismiss` or Escape, now plays its exit first, and showing the same id again restarts its time. F6 moves focus into the stack (`hotkey`), and a bottom stack's Tab order now matches what's on screen.
