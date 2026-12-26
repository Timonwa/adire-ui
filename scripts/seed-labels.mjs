#!/usr/bin/env node
// Creates or updates the repository's labels, so every issue can carry an area,
// a type and a priority. Dry run by default; `--apply` writes. Needs the GitHub
// CLI (`gh`) authenticated, run from inside the repository.
import { execFileSync } from "node:child_process";
import process from "node:process";

const LABELS = [
  // Area (blue)
  {
    name: "area: components",
    color: "1D76DB",
    description: "The base and components tiers",
  },
  {
    name: "area: themes",
    color: "1D76DB",
    description: "Themes, tokens and the stylesheets",
  },
  {
    name: "area: registry",
    color: "1D76DB",
    description: "Installing and the built registry output",
  },
  {
    name: "area: cli",
    color: "1D76DB",
    description: "The adire-ui command-line tool",
  },
  {
    name: "area: storybook",
    color: "1D76DB",
    description: "Storybook, stories and the Foundations pages",
  },

  // Type
  { name: "bug", color: "D73A4A", description: "Something is not working" },
  {
    name: "enhancement",
    color: "0E8A16",
    description: "New feature or request",
  },
  {
    name: "breaking",
    color: "B60205",
    description: "Changes existing behavior incompatibly",
  },
  {
    name: "documentation",
    color: "0075CA",
    description: "Improvements or additions to documentation",
  },
  {
    name: "question",
    color: "D876E3",
    description: "Further information is requested",
  },

  // Priority (red → orange → yellow → green)
  {
    name: "priority: critical",
    color: "B60205",
    description: "Needs immediate attention",
  },
  {
    name: "priority: high",
    color: "D93F0B",
    description: "Should be addressed soon",
  },
  { name: "priority: medium", color: "FBCA04", description: "Normal priority" },
  {
    name: "priority: low",
    color: "0E8A16",
    description: "Nice to have, no rush",
  },

  // Domain (warm tones)
  {
    name: "accessibility",
    color: "E99695",
    description: "Keyboard, screen reader, contrast and motion",
  },
  {
    name: "design",
    color: "FBCA04",
    description: "Visual design and the look of a component or theme",
  },

  // Infra and tooling
  {
    name: "ci/cd",
    color: "5319E7",
    description: "CI/CD pipelines and workflows",
  },
  { name: "dependencies", color: "6F42C1", description: "Dependency updates" },
  { name: "tests", color: "BFD4F2", description: "Tests and stories" },

  // Triage (gray)
  {
    name: "duplicate",
    color: "CFD3D7",
    description: "This issue or pull request already exists",
  },
  { name: "invalid", color: "CFD3D7", description: "This does not seem right" },
  {
    name: "wontfix",
    color: "CFD3D7",
    description: "This will not be worked on",
  },
  {
    name: "stale",
    color: "CFD3D7",
    description: "No activity for a while; closes unless updated",
  },
  { name: "pinned", color: "CFD3D7", description: "Never goes stale" },
  {
    name: "security",
    color: "D73A4A",
    description: "Security-relevant; never goes stale",
  },

  // Community
  {
    name: "good first issue",
    color: "7057FF",
    description: "Good for newcomers",
  },
  {
    name: "help wanted",
    color: "008672",
    description: "Extra attention is needed",
  },
];

function gh(args) {
  return execFileSync("gh", args, {
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  }).trim();
}

const isDryRun = !process.argv.includes("--apply");
console.info(
  isDryRun ? "Label seed (dry run — pass --apply to write)\n" : "Label seed\n",
);

const existing = new Map(
  JSON.parse(
    gh(["label", "list", "--limit", "200", "--json", "name,color,description"]),
  ).map((label) => [label.name.toLowerCase(), label]),
);

let created = 0;
let updated = 0;
let unchanged = 0;

for (const label of LABELS) {
  const key = label.name.toLowerCase();
  const current = existing.get(key);
  existing.delete(key);

  if (!current) {
    created += 1;
    if (isDryRun) {
      console.info(
        `  + create  "${label.name}" (#${label.color}) — ${label.description}`,
      );
      continue;
    }
    gh([
      "label",
      "create",
      label.name,
      "--color",
      label.color,
      "--description",
      label.description,
    ]);
    console.info(`  + created "${label.name}"`);
    continue;
  }

  const isColorSame = current.color.toLowerCase() === label.color.toLowerCase();
  const isDescriptionSame = current.description === label.description;
  if (isColorSame && isDescriptionSame) {
    unchanged += 1;
    continue;
  }

  updated += 1;
  const changes = [
    ...(isColorSame ? [] : [`color #${current.color} → #${label.color}`]),
    ...(isDescriptionSame ? [] : ["description"]),
  ];
  if (isDryRun) {
    console.info(`  ~ update  "${label.name}" (${changes.join(", ")})`);
    continue;
  }
  gh([
    "label",
    "edit",
    label.name,
    "--color",
    label.color,
    "--description",
    label.description,
  ]);
  console.info(`  ~ updated "${label.name}" (${changes.join(", ")})`);
}

// Labels on the repository that the seed does not know are reported, never deleted.
if (existing.size > 0) {
  console.info(
    `\n  ${existing.size} label(s) on the repository are not in the seed:`,
  );
  for (const label of existing.values())
    console.info(`    ? "${label.name}" (#${label.color})`);
}

console.info(
  isDryRun
    ? `\n  ${created} to create, ${updated} to update, ${unchanged} unchanged`
    : `\n  ${created} created, ${updated} updated, ${unchanged} unchanged`,
);
