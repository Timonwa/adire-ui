# Security policy

Thanks for helping keep Adire UI and the apps built with it safe.

## Supported versions

Adire ships two things, and each gets fixes in one place:

- **Components, styles and themes** — the registry on `main`. Older registry versions are not patched.
- **The `adire` CLI** — the latest version published on npm. Older versions are not patched.

## How fixes reach your app

Adire's components are copied into your project as source you own, so a fix in the registry doesn't reach your copies by itself. When an advisory names a component:

1. Run `npx adire list` to see which installed items are behind Adire's current version.
2. Run `npx adire diff <item>` to see how your copy differs from the fixed one.
3. Run `npx adire add <item>` to take the fix. If you've edited the file, add `--overwrite` and reapply your changes, or apply the change shown by `diff` by hand.

The CLI runs through `npx`, so you get its latest version each time unless you've pinned one.

## Reporting a vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

### Preferred: GitHub Security Advisories

Use the repository's **Security** tab → **Report a vulnerability**. This opens a private channel between you and the maintainer, and nothing you submit is public until we publish the advisory together after a fix ships.

### Fallback: email

[me[@]timonwa[dot]com](mailto:me@timonwa.com?subject=Adire%20UI%20security%20report)

Please include:

- A clear description of the issue and its impact
- Steps to reproduce, with the versions you tested against (`npx adire list` shows each component's, `npx adire --version` the CLI's)
- Any proof-of-concept code or logs, if relevant
- Whether you'd like to be credited in the advisory

## In scope

- **The CLI** — changing files outside your project or files it didn't show you before applying, fetching from anywhere other than the registry address it was given, or running code from registry files.
- **Components** — a component rendering text it was given as HTML, or otherwise letting its props run script.
- **`ThemeScript`** — its inline script, the only place Adire sets HTML directly.
- **The registry** — a file that installs somewhere other than its stated place, or pulls in a dependency it doesn't declare.

## Out of scope

- Changes you've made to your own copies of Adire's files
- An app passing an untrusted URL into a link or image; checking URLs is the app's job
- Vulnerabilities in Adire's npm dependencies or in third-party services; report those to their maintainers
- Findings from automated scanners without a reproducible exploit

## What to expect

- **Acknowledgment within 72 hours** of your report reaching me.
- **Initial triage within 7 days**: I'll tell you whether the report is accepted, declined, or needs more detail.
- **Fix timeline depends on severity.** Anything that runs code on a user's machine or in an app's pages is prioritized immediately; lower-severity issues may take longer.
- **Credit.** Reporters of accepted vulnerabilities are credited in the advisory and release notes, unless you'd rather stay anonymous.
- **Coordinated disclosure.** Please give me a reasonable window to ship a fix before publishing details. 90 days is a common baseline; I'll aim faster for anything serious.
