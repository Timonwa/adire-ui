---
"adire-ui-registry": minor
---

A plain `<input type="range">` fills its track up to the thumb in the accent color. Firefox draws the fill itself; elsewhere, set the value as a percentage on `--fill` (`style={{ "--fill": "40%" }}`), and without it the track shows no fill, as before.
