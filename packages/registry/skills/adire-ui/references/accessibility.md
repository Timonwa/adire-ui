# Accessibility with Adire UI

Adire UI's components meet WCAG 2.2 AA when the app gives them the words they ask for. Keep that split in mind: the component owns the behavior, the app owns the content.

## What Adire UI handles

- **Keyboard:** every control works with the keyboard, in the pattern people expect, such as arrow keys in menus, tabs and radio groups, and Escape to close.
- **Focus:** a visible focus ring; dialogs, drawers and menus move focus in, keep it there and send it back to what opened them.
- **Roles and states:** native elements first (`button`, `a`, `input`), with the roles, names and states screen readers announce, such as expanded, selected or busy.
- **Contrast:** every theme's color pairs pass AA in light and dark, with stronger pairs for high contrast and forced colors.
- **Motion and direction:** animations respect reduced motion, and layouts mirror for right-to-left languages.
- **Announcements:** toasts, loading states and changing values reach screen readers through live regions.

## What the app gives

- **Every naming prop a component requires.** It names the control for screen readers, so it can't be left out or emptied:

  | Component                                                                                                                    | Prop                              |
  | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
  | `IconButton`, `Slider`, `RangeSlider`, `ProgressBar`, `Tabs`, `TabsNav`, `SegmentedControl`, `Menu`, `Popover`, `UsageMeter` | `label`                           |
  | `Dialog`, `Drawer`, `AccordionItem`                                                                                          | `title`                           |
  | `DataTable`                                                                                                                  | `caption`                         |
  | `Image`                                                                                                                      | `alt` (`""` when it's decoration) |

- **Labels on fields.** Give `Input`, `Select`, `Checkbox` and the other fields a `label`, or wrap them in `Field`. Use `aria-label` only when the design has no visible label.
- **Words a reader understands out of context:** "Delete pattern", not "Click here"; a link's text says where it goes.
- **Headings in order** on the page (one `h1`, then `h2`, then `h3`), and landmarks such as `main` and `nav` in the layout.
- **Translated default text.** Visible text a component writes itself comes from a `*Label` prop or a `labels` object, such as `DataTable`'s `loadingLabel` or `Lightbox`'s `labels.previous`, so the app can pass its own language.
- **Meaning beyond color.** Pair a `tone` with words or an icon, such as a "Failed" badge, not only a red one.

## Don't undo it

- Don't replace a component's button or link with a `div` and a click handler.
- Don't remove the focus ring with `outline-none` or a `focus:` class.
- Don't set colors outside the theme; they skip the contrast checks every theme passes.
