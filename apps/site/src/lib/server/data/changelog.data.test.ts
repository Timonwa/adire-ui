import { describe, expect, it } from "vitest";
import { parseChangelog } from "@/lib/server/data/changelog.data";

const SOURCE = `# adire-ui-registry

## 0.4.1

### Patch Changes

- [#12](https://github.com/o/r/pull/12) [\`1a2b3c4\`](https://github.com/o/r/commit/1a2b3c4) Thanks [@dyer](https://github.com/dyer)! - Themes say more:

  - What each one is for.
  - How each one works.

## 0.4.0

### Minor Changes

- 9f8e7d6: \`Image\` renders through your app's own image component,
  so it uses your framework's image handling.

### Patch Changes

- Hooks cover more edge cases.
`;

describe("a Changesets changelog read as releases", () => {
  const releases = parseChangelog(
    SOURCE,
    "ui",
    "adire-ui-registry",
    (version) => (version === "0.4.1" ? "2026-12-21" : null),
  );

  it("reads each version, its id and its date", () => {
    expect(releases.map((release) => release.name)).toEqual([
      "adire-ui-registry 0.4.1",
      "adire-ui-registry 0.4.0",
    ]);
    expect(releases[0]).toMatchObject({
      id: "adire-ui-registry-0-4-1",
      date: "2026-12-21",
    });
    expect(releases[1]?.date).toBeNull();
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

  it("finds nothing in a file with no versions", () => {
    expect(
      parseChangelog("# adire-ui-registry\n", "ui", "adire-ui-registry"),
    ).toEqual([]);
  });
});
