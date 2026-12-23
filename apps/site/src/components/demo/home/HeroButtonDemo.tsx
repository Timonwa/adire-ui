"use client";

import { Save } from "lucide-react";
import {
  Button,
  type ButtonTone,
  type ButtonVariant,
} from "@adire/release/ui/base/button";
import { Stage } from "../Stage";
import { usePreviewFrame } from "../use-preview-frame";

const VARIANTS: readonly ButtonVariant[] = [
  "solid",
  "soft",
  "outline",
  "ghost",
];
const TONES: readonly ButtonTone[] = ["primary", "neutral", "danger"];
const SIZES = ["sm", "md", "lg"] as const;

const pick = <T extends string>(options: readonly T[], value: unknown) =>
  options.find((option) => option === value);

/** The hero's live Button; the controls beside its frame send each prop. */
export function HeroButtonDemo() {
  const { args } = usePreviewFrame();
  const label =
    typeof args.label === "string" && args.label ? args.label : "Save order";
  return (
    <Stage className="flex items-center justify-center p-6">
      <Button
        variant={pick(VARIANTS, args.variant) ?? "solid"}
        tone={pick(TONES, args.tone) ?? "primary"}
        size={pick(SIZES, args.size) ?? "md"}
        loading={args.loading === true}
        disabled={args.disabled === true}
        start={<Save />}
      >
        {label}
      </Button>
    </Stage>
  );
}
