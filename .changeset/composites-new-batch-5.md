---
"adire-ui-registry": minor
---

New components: ContextMenu, Menubar, NavigationMenu and Toolbar, with submenus in Menu and toggles on Button.

- Menu items take `items` for a submenu beside them, opened with the right arrow, a click or the pointer, and closed with the left arrow or Escape.
- ContextMenu opens Menu's list where the reader right-clicks or long-presses, or with Shift+F10 from inside the area.
- Menubar lines up menus along a bar, following the ARIA menubar pattern.
- NavigationMenu is a site's header navigation with link groups in disclosure panels and the current page marked.
- Toolbar is a named row of controls with one Tab stop and arrow keys, with `ToolbarSeparator` between groups.
- Button and IconButton take `pressed`, which sets `aria-pressed` and shows a bar under the label, as ToggleGroup's buttons do.
