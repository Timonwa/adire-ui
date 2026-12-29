# Security policy

Report a vulnerability in Adire UI privately. Don't open a public issue for it.

## Report a vulnerability

Report it through GitHub's private vulnerability reporting: on the repository's **Security** tab, select **Report a vulnerability**. The report stays private between you and the maintainer until the advisory is published after a fix ships.

If you can't use GitHub, email [me@timonwa.com](mailto:me@timonwa.com?subject=Adire UI%20UI%20security%20report) with the subject "Adire UI security report".

Include in the report:

- What the problem is, and what an attacker could do with it.
- Steps to reproduce it, with the versions you tested. `npx adire-ui --version` shows the CLI's version, and `npx adire-ui list` shows each installed item's.
- Any proof-of-concept code or logs.
- Whether you want to be credited.

## What happens after you report

- You get an acknowledgment within 72 hours.
- Within 7 days, you hear whether the report is accepted, declined or needs more detail.
- How fast a fix ships depends on severity. Anything that runs code on a user's machine or in an app's pages comes first.
- Accepted reports are credited in the advisory and the release notes, unless you'd rather stay anonymous.
- Give a fix time to ship before you publish details. The usual window is 90 days, and serious issues aim for less.

## Supported versions

Adire UI ships two packages, and fixes go into the latest release of each:

| Package             | What it is                                    | Supported version                      |
| ------------------- | --------------------------------------------- | -------------------------------------- |
| `adire-ui`          | The CLI, published on npm                     | The latest version on npm              |
| `adire-ui-registry` | The components, styles and themes it installs | The latest `adire-ui-registry` release |

Older versions don't get patches.

## Take a fix into your app

Run the CLI as `npx adire-ui@latest` to be sure you have its newest version.

Components are different. `npx adire-ui add` copies them into your app as source you own, so a fix in Adire UI doesn't change your copies by itself. To take a fix for an installed item:

1. Run `npx adire-ui list` to see which installed items differ from Adire UI's current version.
2. Run `npx adire-ui diff <item>` to see how your copy differs from the fixed one.
3. Run `npx adire-ui add <item> --overwrite` to replace your copy, then reapply any edits you made. Or apply the change that `diff` showed by hand.

## What's in scope

Adire UI's components hold no secrets and make no network calls. The CLI makes network calls only to fetch registry files. A report is in scope when one of these parts does something it shouldn't:

| Part              | Examples of a vulnerability                                                                                                                                                |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The CLI           | Writing files outside the project, changing files it didn't show you first, fetching from anywhere but the registry address it was given, running code from registry files |
| Components        | Rendering text from props as HTML, or otherwise letting props run script                                                                                                   |
| `ThemeModeScript` | Its fixed inline script, the only place Adire UI sets HTML directly                                                                                                        |
| The registry      | A file that installs somewhere other than its stated path, or an item that pulls in a dependency it doesn't declare                                                        |

## What's out of scope

- Changes an app has made to its own copies of Adire UI's files.
- An app passing an untrusted URL to a link or an image. Checking URLs is the app's job.
- Vulnerabilities in Adire UI's npm dependencies or in third-party services. Report those to their maintainers.
- Automated scanner findings without a reproducible exploit.
