"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { Button } from "@/ui/base/button";
import { Checkbox } from "@/ui/base/checkbox";
import { Code } from "@/ui/base/code";
import { List, ListItem } from "@/ui/base/list";
import { Modal } from "@/ui/composites/modal";
import { SegmentedControl } from "@/ui/composites/segmented-control";
import {
  PACKAGE_MANAGERS,
  PACKAGE_RUNNERS,
  isPackageManager,
  type PackageManager,
} from "@/lib/constants";
import { useCopyToClipboard } from "@/lib/hooks";
import {
  THEME_PARTS,
  TOKEN_MODES,
  figmaTokenFiles,
  themeTokenSets,
  zipFiles,
  type ThemePart,
} from "@/lib/utils";

const PART_LABELS: Record<ThemePart, string> = {
  style: "Style",
  colors: "Colors",
  fonts: "Fonts",
};

type Output = "command" | "prompt" | "css" | "figma";
type Project = "setUp" | "existing" | "new";

/* An app with Adire UI switches its theme; any other is set up with this one. */
const PROJECTS: { value: Project; label: string }[] = [
  { value: "existing", label: "Not set up yet" },
  { value: "setUp", label: "Already uses Adire UI" },
];
const NEW_PROJECT = { value: "new", label: "New app" } as const;

const OUTPUTS: { value: Output; label: string }[] = [
  { value: "command", label: "Command" },
  { value: "prompt", label: "AI prompt" },
  { value: "css", label: "Theme file" },
  { value: "figma", label: "Figma variables" },
];

const COPY_LABELS: Record<Output, string> = {
  command: "Copy command",
  prompt: "Copy prompt",
  css: "Copy theme file",
  figma: "Download for Figma",
};

const isOutput = (value: string): value is Output =>
  OUTPUTS.some((output) => output.value === value);

/** The preset as a command, a prompt for an AI tool, or the theme file itself, ready to copy. */
export function GetCodeDialog({
  open,
  onOpenChange,
  code,
  css,
  file,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  code: string;
  /** The theme file the preset makes, for pasting in by hand. */
  css: string;
  /** The theme file's name, without its extension. */
  file: string;
}) {
  const [parts, setParts] = useState<ThemePart[]>([...THEME_PARTS]);
  const [output, setOutput] = useState<Output>("command");
  const [project, setProject] = useState<Project>("existing");
  const [runner, setRunner] = useState<PackageManager>("npm");
  const textCopy = useCopyToClipboard();
  const linkCopy = useCopyToClipboard();

  const isAddressed = output === "command" || output === "prompt";
  /* Only a prompt can ask for a new app. */
  const app = output === "command" && project === "new" ? "existing" : project;
  /* Only an app that has a theme can take some parts of a preset onto it. */
  const isWholePreset = !isAddressed || app !== "setUp";
  const chosen = isWholePreset ? [...THEME_PARTS] : parts;
  const isPartial = chosen.length < THEME_PARTS.length;
  const run = PACKAGE_RUNNERS[runner].run;
  const apply =
    app !== "setUp"
      ? `${run} adire-ui init --preset ${code} --name ${file}`
      : isPartial
        ? `${run} adire-ui theme --preset ${code} --only ${chosen.join(",")}`
        : `${run} adire-ui theme ${file} --preset ${code}`;
  const check = `${run} adire-ui theme check`;

  const prompts: Record<Project, string> = {
    setUp: isPartial
      ? `In this React app, apply the ${joinParts(chosen)} of an Adire UI theme preset to the app's active Adire UI theme by running \`${apply}\`. Then run \`${check}\` and fix anything it reports.`
      : `In this React app, which already uses Adire UI, add my theme and switch to it by running \`${apply}\`. Then run \`${check}\` and fix anything it reports.`,
    existing: `In this React app, set up Adire UI with my theme by running \`${apply}\`. It adds Adire UI's stylesheets and writes the theme to adire-ui/themes/${file}.css. Then run \`${check}\` and fix anything it reports.`,
    new: `Create a new React app with Tailwind CSS v4, using the framework I ask for (such as Next.js, Vite or React Router). Then, in the new app, set up Adire UI with my theme by running \`${apply}\`, and run \`${check}\` and fix anything it reports.`,
  };
  /* The box shows only the tokens, so the file reads at a glance; Copy takes the whole file,
     comments included, as the CLI would write it. */
  const tokens = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\{\n\n+/g, "{\n")
    .trim();
  const titles: Record<Output, string> = {
    command: "Terminal",
    prompt: "AI prompt",
    css: `adire-ui/themes/${file}.css`,
    figma: `${file}-figma-tokens.zip`,
  };
  const text =
    output === "command" ? apply : output === "prompt" ? prompts[project] : css;

  /* The same conversion as `npx adire-ui theme tokens`, run on this theme file: one file per mode,
     zipped, because a browser asks before a page saves several files at once. */
  const download = () => {
    const files = figmaTokenFiles(themeTokenSets(css));
    const zip = zipFiles(
      TOKEN_MODES.map((mode) => ({
        path: `${file}/${mode}.tokens.json`,
        content: `${JSON.stringify(files[mode], null, 2)}\n`,
      })),
    );
    const url = URL.createObjectURL(zip);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${file}-figma-tokens.zip`;
    link.click();
    URL.revokeObjectURL(url);
    textCopy.showCopied();
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      width="lg"
      title="Get code"
      /* One height for every output, so switching between them never resizes the dialog;
         the header and footer stay put and only the body scrolls. */
      className="h-[min(38rem,calc(100dvh-2rem))]"
      header={
        <div className="mt-1 flex flex-col gap-4">
          <p className="text-sm text-muted">
            Take this theme into your app with a command, an AI tool or the file
            itself, or take it into Figma.
          </p>
          <SegmentedControl
            label="Output"
            hideLabel
            name="get-code-output"
            size="sm"
            value={output}
            onValueChange={(value) => isOutput(value) && setOutput(value)}
            options={OUTPUTS}
          />
        </div>
      }
      footer={
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            tone="neutral"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            disabled={chosen.length === 0}
            onClick={() =>
              output === "figma" ? download() : void textCopy.copy(text)
            }
          >
            {textCopy.isCopied
              ? output === "figma"
                ? "Downloaded"
                : "Copied"
              : COPY_LABELS[output]}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-md border border-border bg-bg-inset px-3 py-2">
          <span className="shrink-0 text-xs font-medium text-muted">
            Preset code
          </span>
          <Code className="min-w-0 flex-1 truncate">{code}</Code>
          <Button
            variant="ghost"
            size="xs"
            start={<Link2 />}
            className="shrink-0"
            onClick={() =>
              void linkCopy.copy(
                `${window.location.origin}/builder?preset=${code}`,
              )
            }
          >
            {linkCopy.isCopied ? "Copied" : "Copy link"}
          </Button>
        </div>
        {isAddressed && (
          <SegmentedControl
            label="Your app"
            name="get-code-project"
            size="xs"
            value={app}
            onValueChange={(value) => setProject(value as Project)}
            options={
              output === "prompt" ? [...PROJECTS, NEW_PROJECT] : PROJECTS
            }
          />
        )}
        {!isWholePreset && (
          <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {/* Floated, because a legend won't sit in the row with the boxes. */}
            <legend className="float-start me-1 text-sm font-medium text-text">
              Take
            </legend>
            {THEME_PARTS.map((part) => (
              <Checkbox
                key={part}
                label={PART_LABELS[part]}
                checked={parts.includes(part)}
                onChange={(event) => {
                  const on = event.currentTarget.checked;
                  setParts((current) =>
                    THEME_PARTS.filter((other) =>
                      other === part ? on : current.includes(other),
                    ),
                  );
                }}
              />
            ))}
          </fieldset>
        )}
        <div className="overflow-hidden rounded-md border border-border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-bg-inset px-3 py-1.5">
            <span className="font-mono text-xs text-muted">
              {titles[output]}
            </span>
            {isAddressed && (
              <SegmentedControl
                label="Package manager"
                hideLabel
                name="get-code-runner"
                size="xs"
                value={runner}
                onValueChange={(value) =>
                  isPackageManager(value) && setRunner(value)
                }
                options={PACKAGE_MANAGERS.map((manager) => ({
                  value: manager,
                  label: PACKAGE_RUNNERS[manager].label,
                }))}
              />
            )}
          </div>
          {output === "figma" ? (
            <div className="flex flex-col gap-3 p-3">
              <div className="font-mono text-heading">
                <List marker="none" size="sm">
                  {TOKEN_MODES.map((mode) => (
                    <ListItem key={mode}>
                      {file}/{mode}.tokens.json
                    </ListItem>
                  ))}
                </List>
              </div>
              <div className="text-muted">
                <List marker="decimal" size="sm">
                  <ListItem>Unzip the download.</ListItem>
                  <ListItem>
                    In Figma, open the Variables view and create a new, empty
                    collection.
                  </ListItem>
                  <ListItem>
                    Drag all four files into it together. Each becomes a mode:
                    light, dark, and each in high contrast.
                  </ListItem>
                </List>
              </div>
            </div>
          ) : (
            <pre className="p-3 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap text-heading">
              {output === "css" ? tokens : text}
            </pre>
          )}
        </div>
        {chosen.length === 0 && (
          <p className="text-sm text-danger-text">Choose at least one part.</p>
        )}
      </div>
    </Modal>
  );
}

function joinParts(parts: ThemePart[]): string {
  const names = parts.map((part) => PART_LABELS[part].toLowerCase());
  return names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
