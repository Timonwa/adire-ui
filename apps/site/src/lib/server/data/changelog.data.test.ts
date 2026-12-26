import { describe, expect, it } from "vitest";
import { parseChangelog } from "@/lib/server/data/changelog.data";

const SOURCE = `# adire-ui-registry

## 0.4.1

### Patch Changes

- 1a2b3c4: Theme descriptions in the registry describe how each one works.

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

  it("groups the changes, drops the commit hash, and joins a wrapped line", () => {
    expect(releases[1]?.groups).toEqual([
      {
        title: "Minor changes",
        items: [
          "`Image` renders through your app's own image component, so it uses your framework's image handling.",
        ],
      },
      { title: "Patch changes", items: ["Hooks cover more edge cases."] },
    ]);
    expect(releases[0]?.groups[0]?.items[0]).not.toMatch(/^1a2b3c4/);
  });

  it("finds nothing in a file with no versions", () => {
    expect(
      parseChangelog("# adire-ui-registry\n", "ui", "adire-ui-registry"),
    ).toEqual([]);
  });
});
