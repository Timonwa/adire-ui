---
"adire-ui-registry": minor
---

CommandMenu can now show results from your own search, such as one on a server. Pass `filter={false}`, search for the text `onInputValueChange` reports, and give the results as `items`. `loading` shows that they're on their way, and `empty` sets the message when there are none. A command with an `href` is a link, so people can open it in a new tab. Screen readers now hear how many commands match as they type, and the new `matches` and `loading` labels set those words.

In Select, Combobox, Listbox and CommandMenu, a mouse resting over the list no longer takes the highlight when the list scrolls or its options change, so Enter chooses what the keyboard is on.
