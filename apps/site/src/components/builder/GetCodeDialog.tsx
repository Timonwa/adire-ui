"use client";

import { useId, useState } from "react";
import { Link2 } from "lucide-react";
import { Button } from "@/ui/base/button";
import { Checkbox } from "@/ui/base/checkbox";
import { Modal } from "@/ui/composites/modal";
import { SegmentedControl } from "@/ui/composites/segmented-control";
import {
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

/* The builder leads with pnpm, where the docs lead with npm. */
const RUNNER_ORDER: readonly PackageManager[] = ["pnpm", "npm", "yarn", "bun"];

const PART_LABELS: Record<ThemePart, { title: string }> = {
  style: { title: "Style" },
  colors: { title: "Colors" },
  fonts: { title: "Fonts" },
};

type Output = "command" | "prompt" | "css" | "figma";
type Project = "existing" | "new";

const OUTPUTS: { value: Output; label: string }[] = [
  { value: "command", label: "Command" },
  { value: "prompt", label: "Prompt" },
  { value: "css", label: "Theme CSS" },
  { value: "figma", label: "Figma tokens" },
];

const COPY_LABELS: Record<Output, string> = {
  command: "Copy command",
  prompt: "Copy prompt",
  css: "Copy theme",
  figma: "Download files",
};

const isOutput = (value: string): value is Output =>
  OUTPUTS.some((output) => output.value === value);

/* A name init's --name takes: lowercase letters, digits and hyphens, starting with a letter. */
const toFileName = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^[^a-z]+|-$/g, "") || "custom";

/** The preset as an init command, a prompt for an AI tool, or the theme file itself, ready to copy. */
export function GetCodeDialog({
  open,
  onOpenChange,
  code,
  css,
  name,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  code: string;
  /** The theme file the preset makes, for pasting in by hand. */
  css: string;
  name: string;
}) {
  const [parts, setParts] = useState<ThemePart[]>([...THEME_PARTS]);
  const [output, setOutput] = useState<Output>("command");
  const [project, setProject] = useState<Project>("existing");
  const [runner, setRunner] = useState<PackageManager>("pnpm");
  const textCopy = useCopyToClipboard();
  const linkCopy = useCopyToClipboard();

  const file = toFileName(name);
  /* A new app and the theme file always take the whole preset; only an existing app can take
     some parts, which init lays onto the theme the app already has. */
  const isWholePreset =
    output === "css" || output === "figma" || project === "new";
  const chosen = isWholePreset ? [...THEME_PARTS] : parts;
  const isPartial = chosen.length < THEME_PARTS.length;
  const run = PACKAGE_RUNNERS[runner].run;
  const init = isPartial
    ? `${run} adire-ui init --preset ${code} --only ${chosen.join(",")}`
    : `${run} adire-ui init --preset ${code} --name ${file}`;
  const check = `${run} adire-ui check`;

  const prompts: Record<Project, string> = {
    existing: isPartial
      ? `In this React app, apply the ${joinParts(chosen)} of an Adire UI theme preset to the app's active Adire UI theme by running \`${init}\`. Then run \`${check}\` and fix anything it reports.`
      : `In this React app, set up Adire UI with my theme by running \`${init}\`. If Adire UI isn't set up yet, this installs its stylesheets and writes the theme to adire-ui/themes/${file}.css; if it is, it adds the theme and makes it active. Then run \`${check}\` and fix anything it reports.`,
    new: `Create a new React app with Tailwind CSS v4, using the framework I ask for (such as Next.js, Vite or React Router). Then, in the new app, set up Adire UI with my theme by running \`${init}\`, and run \`${check}\` and fix anything it reports.`,
  };
  /* The box shows only the tokens, so the file reads at a glance; Copy takes the whole file,
     comments included, as init would write it. */
  const tokens = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\{\n\n+/g, "{\n")
    .trim();
  const text =
    output === "command" ? init : output === "prompt" ? prompts[project] : css;

  const titleId = useId();
  /* The same conversion as `npx adire-ui tokens`, run on this theme file: one file per mode,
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
      labelledBy={titleId}
      /* One height for every output, so switching between them never resizes the dialog;
         the header and footer stay put and only the body scrolls. */
      className="h-[min(38rem,calc(100dvh-2rem))]"
      header={
        <div className="flex flex-col gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-semibold text-heading">
              Get code
            </h2>
            <p className="mt-1 text-sm text-muted">
              Apply this theme with Adire UI&apos;s CLI, hand it to an AI tool,
              copy the theme file, or take it into Figma.
            </p>
          </div>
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
            Cancel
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
          <span className="text-xs font-medium text-muted">Preset</span>
          <code className="truncate font-mono text-sm text-heading">
            {code}
          </code>
          <Button
            variant="ghost"
            size="xs"
            start={<Link2 />}
            className="ms-auto shrink-0"
            onClick={() =>
              void linkCopy.copy(
                `${window.location.origin}/builder?preset=${code}`,
              )
            }
          >
            {linkCopy.isCopied ? "Copied" : "Copy link"}
          </Button>
        </div>
        {output === "prompt" && (
          <SegmentedControl
            label="Project"
            name="get-code-project"
            size="xs"
            value={project}
            onValueChange={(value) =>
              setProject(value === "new" ? "new" : "existing")
            }
            options={[
              { value: "existing", label: "Existing app" },
              { value: "new", label: "New app" },
            ]}
          />
        )}
        {!isWholePreset && (
          <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <legend className="float-start me-1 text-sm font-medium text-text">
              Apply
            </legend>
            {THEME_PARTS.map((part) => (
              <Checkbox
                key={part}
                label={PART_LABELS[part].title}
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
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-bg-inset px-3 py-1.5">
            <span className="font-mono text-xs text-muted">
              {output === "css"
                ? `adire-ui/themes/${file}.css`
                : output === "figma"
                  ? `${file}-figma-tokens.zip`
                  : output === "prompt"
                    ? "Prompt"
                    : "Terminal"}
            </span>
            {output !== "css" && output !== "figma" && (
              <div className="ms-auto">
                <SegmentedControl
                  label="Package manager"
                  hideLabel
                  name="get-code-runner"
                  size="xs"
                  value={runner}
                  onValueChange={(value) =>
                    isPackageManager(value) && setRunner(value)
                  }
                  options={RUNNER_ORDER.map((manager) => ({
                    value: manager,
                    label: PACKAGE_RUNNERS[manager].label,
                  }))}
                />
              </div>
            )}
          </div>
          {output === "figma" ? (
            <div className="flex flex-col gap-3 px-3 py-3 text-sm text-text">
              <ul className="font-mono text-heading">
                {TOKEN_MODES.map((mode) => (
                  <li key={mode}>
                    {file}/{mode}.tokens.json
                  </li>
                ))}
              </ul>
              <ol className="list-decimal space-y-1 ps-5 text-muted">
                <li>Unzip the download.</li>
                <li>
                  In Figma, open the Variables view and create a new, empty
                  collection.
                </li>
                <li>
                  Drag all four files into it together. Each becomes a mode:
                  light, dark, and each in high contrast.
                </li>
              </ol>
            </div>
          ) : (
            <pre className="px-3 py-3 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words text-heading">
              {output === "css" ? tokens : text}
            </pre>
          )}
        </div>
        {chosen.length === 0 && (
          <p className="text-sm text-danger-text">
            Choose at least one part to apply.
          </p>
        )}
      </div>
    </Modal>
  );
}

function joinParts(parts: ThemePart[]): string {
  const names = parts.map((part) => PART_LABELS[part].title.toLowerCase());
  return names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
