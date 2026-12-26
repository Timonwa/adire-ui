---
"adire-ui-registry": minor
---

SegmentedControl, Switch, Badge, Tabs and TabsNav take the look the website's design draws for them.

- SegmentedControl: the chosen segment sits raised on a white surface on a quiet track, with room around it, and the `tone` colors its text instead of filling the segment. The track no longer draws a ring.
- Badge: fully round by default (`radius="full"`), with a little less side padding at `md` and more room before the status dot.
- Tabs and TabsNav: the selected tab's text is the heading color in every tone, and the tone colors only its underline. Selected and unselected tabs share one weight, and `sm` tabs have more room at the sides. Controls passed in `actions` sit at the end of the row with no divider before them.
- Switch: the track is a solid fill in both states, gray when off and the tone's color when on, and the thumb is a raised white circle that moves to the other side.
- Button's story has controls for `disabled`, `start` and `end`, and its text reads "Dye the cloth". `href` is left out of the controls. New `Variants` and `Tones` stories show each on its own.

Run `npx adire-ui add segmented-control switch badge tabs tabs-nav --overwrite` to take the new look. If you edited any of these files, `npx adire-ui diff segmented-control switch badge tabs tabs-nav` shows what changed first.
