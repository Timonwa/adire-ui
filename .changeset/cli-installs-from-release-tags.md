---
"adire": minor
---

The CLI installs from the newest release tag instead of the release branch: each command asks GitHub for the newest `adire-ui@x.y.z` tag once and reads the registry there, so you only ever get released code. When GitHub can't be reached or its rate limit is hit, the command stops and says so; pass `--registry` or set `ADIRE_REGISTRY` to read another copy of the registry.
