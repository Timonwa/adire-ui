"use client";

import { useEffect, useState } from "react";
import { Link2 } from "lucide-react";
import { Button } from "@/ui/base/button";
import { Checkbox } from "@/ui/base/checkbox";
import { Dialog } from "@/ui/components/dialog";
import { SegmentedControl } from "@/ui/components/segmented-control";
import { THEME_PARTS, type ThemePart } from "@/lib/utils";

const RUNNERS = {
  pnpm: "pnpm dlx",
  npm: "npx",
  yarn: "yarn dlx",
  bun: "bunx",
} as const;
type Runner = keyof typeof RUNNERS;

const PART_LABELS: Record<ThemePart, { title: string; detail: string }> = {
  style: { title: "Style", detail: "Corners, spacing, shadows" },
  colors: { title: "Colors", detail: "Primary, Secondary, Base" },
  fonts: { title: "Fonts", detail: "Heading and body" },
};

const isRunner = (value: string): value is Runner => value in RUNNERS;

/** The preset as a command for init, or as a prompt for an AI tool, ready to copy. */
export function GetCodeDialog({
  open,
  onClose,
  code,
}: {
  open: boolean;
  onClose: () => void;
  code: string;
}) {
  const [parts, setParts] = useState<ThemePart[]>([...THEME_PARTS]);
  const [output, setOutput] = useState<"command" | "prompt">("command");
  const [runner, setRunner] = useState<Runner>("pnpm");
  const [copied, setCopied] = useState<"text" | "link" | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  /* All three parts is the whole preset; fewer go through --only, onto the app's own theme. */
  const only =
    parts.length < THEME_PARTS.length ? ` --only ${parts.join(",")}` : "";
  const run = RUNNERS[runner];
  const command = `${run} adire init --preset ${code}${only}`;
  const prompt = `In this React app, run ${command} to apply the Adire theme. Then run ${run} adire check and fix anything it reports.`;
  const text = output === "command" ? command : prompt;

  const copy = (value: string, what: "text" | "link") =>
    void navigator.clipboard.writeText(value).then(() => setCopied(what));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Get code"
      description="Apply this theme to your app with Adire's CLI."
      confirmLabel={
        copied === "text"
          ? "Copied"
          : output === "command"
            ? "Copy command"
            : "Copy prompt"
      }
      confirmDisabled={parts.length === 0}
      onConfirm={() => copy(text, "text")}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3 rounded-md border border-border bg-bg-subtle px-3 py-2">
          <span className="text-xs font-medium text-muted">Preset</span>
          <code className="font-mono text-sm text-heading">{code}</code>
          <Button
            variant="ghost"
            size="xs"
            start={<Link2 />}
            className="ms-auto"
            onClick={() =>
              copy(`${window.location.origin}/builder?preset=${code}`, "link")
            }
          >
            {copied === "link" ? "Copied" : "Copy link"}
          </Button>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-text">Apply</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {THEME_PARTS.map((part) => (
              <div
                key={part}
                className="rounded-md border border-border p-3 has-checked:border-accent has-checked:bg-accent-soft"
              >
                <Checkbox
                  label={PART_LABELS[part].title}
                  description={PART_LABELS[part].detail}
                  checked={parts.includes(part)}
                  onChange={(event) => {
                    const on = event.currentTarget.checked;
                    setParts((current) =>
                      THEME_PARTS.filter((name) =>
                        name === part ? on : current.includes(name),
                      ),
                    );
                  }}
                />
              </div>
            ))}
          </div>
        </fieldset>
        <div className="overflow-hidden rounded-md border border-border">
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-bg-subtle px-2 py-1.5">
            <SegmentedControl
              label="Output"
              hideLabel
              name="get-code-output"
              size="xs"
              value={output}
              onValueChange={(value) =>
                setOutput(value === "prompt" ? "prompt" : "command")
              }
              options={[
                { value: "command", label: "Command" },
                { value: "prompt", label: "Prompt" },
              ]}
            />
            <div className="ms-auto">
              <SegmentedControl
                label="Package manager"
                hideLabel
                name="get-code-runner"
                size="xs"
                value={runner}
                onValueChange={(value) => isRunner(value) && setRunner(value)}
                options={Object.keys(RUNNERS).map((value) => ({
                  value,
                  label: value,
                }))}
              />
            </div>
          </div>
          <p className="px-3 py-3 font-mono text-sm leading-relaxed break-words text-heading">
            {text}
          </p>
        </div>
        {parts.length === 0 && (
          <p className="text-sm text-danger-text">
            Choose at least one part to apply.
          </p>
        )}
      </div>
    </Dialog>
  );
}
