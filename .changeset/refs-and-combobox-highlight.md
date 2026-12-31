---
"adire-ui-registry": patch
---

Combobox with `multiple` keeps the highlight on the option you just chose. It used to jump to another option when you had typed to find it, so pressing Enter again changed the wrong one. Screen readers now hear when a chosen value is taken off, such as "Eleko removed", and the new `removed` label sets those words. FileUpload, NavigationMenu and Splitter now take a `ref`, which they used to ignore.
