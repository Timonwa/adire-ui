---
"adire-ui-registry": minor
---

New components: Combobox, Listbox and CommandMenu, on one shared list.

- Combobox is a text field that filters a list as the reader types, choosing one value, or several shown as removable tags with `multiple`. `allowCustomValue` adds what's typed, `filter={false}` with `onInputValueChange` and `loading` takes results from a server, and it says when nothing matches.
- Listbox shows a list of options in place, for one value or several, with one Tab stop, arrow keys and typeahead.
- CommandMenu is a command palette in a Modal, narrowed by each typed word and the commands' `keywords`, run with Enter, opened by a `shortcut` such as Cmd+K.
- Select, Combobox, Listbox and CommandMenu share `listbox-shared`: the option list, its keys, typeahead and how one option draws. Select looks and behaves as before.
