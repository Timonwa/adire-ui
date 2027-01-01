import { describe, expect, it } from "vitest";
import { parseReleases } from "@/lib/server/data/changelog.data";

const ENTRIES = [
  {
    tag_name: "adire-ui-registry@0.4.0",
    published_at: "2026-12-14T09:00:00Z",
    draft: false,
    body: `### Minor Changes

- 9f8e7d6: \`Image\` renders through your app's own image component,
  so it uses your framework's image handling.

### Patch Changes

- Hooks cover more edge cases.
`,
  },
  {
    tag_name: "adire-ui-registry@0.4.1",
    published_at: "2026-12-21T09:00:00Z",
    draft: false,
    body: `### Patch Changes

- [#12](https://github.com/o/r/pull/12) [\`1a2b3c4\`](https://github.com/o/r/commit/1a2b3c4) Thanks [@dyer](https://github.com/dyer)! - Themes say more:

  - What each one is for.
  - How each one works.
`,
  },
];

describe("GitHub's releases as the changelog shows them", () => {
  const releases = parseReleases(ENTRIES);

  it("reads each version, its id and its date, newest first", () => {
    expect(releases.map((release) => release.name)).toEqual([
      "adire-ui-registry 0.4.1",
      "adire-ui-registry 0.4.0",
    ]);
    expect(releases[0]).toMatchObject({
      id: "adire-ui-registry-0-4-1",
      pkg: "ui",
      version: "0.4.1",
      date: "2026-12-21",
    });
  });

  it("groups the changes, drops the links before each one, joins a wrapped line and keeps its points", () => {
    expect(releases[1]?.groups).toEqual([
      {
        title: "Minor changes",
        items: [
          "`Image` renders through your app's own image component, so it uses your framework's image handling.",
        ],
      },
      { title: "Patch changes", items: ["Hooks cover more edge cases."] },
    ]);
    expect(releases[0]?.groups[0]?.items).toEqual([
      "Themes say more:\n- What each one is for.\n- How each one works.",
    ]);
  });

  it("keeps text written on GitHub, with its Windows line endings", () => {
    const [release] = parseReleases([
      {
        tag_name: "adire-ui@0.1.0",
        published_at: "2027-01-18T09:00:00Z",
        body: "The first release.\r\n\r\n### Minor Changes\r\n\r\n- `init` sets up an app.\r\n",
      },
    ]);
    expect(release?.groups).toEqual([
      { title: "", items: ["The first release."] },
      { title: "Minor changes", items: ["`init` sets up an app."] },
    ]);
  });

  it("leaves out drafts, other tags and an answer that isn't a list", () => {
    expect(
      parseReleases([
        { tag_name: "adire-ui@0.2.0", draft: true, body: "" },
        { tag_name: "v1", body: "" },
      ]),
    ).toEqual([]);
    expect(parseReleases({ message: "API rate limit exceeded" })).toEqual([]);
  });
});
