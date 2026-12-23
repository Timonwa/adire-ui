"use client";

import type { CSSProperties } from "react";
import { Badge } from "@adire/release/ui/base/badge";
import { Button } from "@adire/release/ui/base/button";
import { Input } from "@adire/release/ui/base/input";
import { Switch } from "@adire/release/ui/base/switch";
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@adire/release/ui/components/card";
import { Stage } from "../Stage";
import { reportHeight, usePreviewFrame } from "../use-preview-frame";

/* The theme derives its corner and shadow steps on :root, so a scope that changes the
   seeds restates the steps from them, as the theme file writes each one. */
function scopeStyle(args: Record<string, unknown>): CSSProperties | undefined {
  const { radius, density, depth } = args;
  if (
    typeof radius !== "number" ||
    typeof density !== "number" ||
    typeof depth !== "number"
  )
    return undefined;
  const rem = `${radius}rem`;
  const step = (factor: number) => `calc(${rem} * ${factor})`;
  const shadow = (y: number, blur: number, alpha: number) =>
    `0 calc(${depth}px * ${y}) calc(var(--depth-blur) * ${blur}) rgba(var(--shadow-hue), calc(var(--depth-alpha) * ${alpha}))`;
  return {
    "--radius": rem,
    "--radius-xs": step(0.33),
    "--radius-sm": step(0.5),
    "--radius-md": rem,
    "--radius-lg": step(1.33),
    "--radius-xl": step(1.67),
    "--density": `${density}rem`,
    "--depth-y": `${depth}px`,
    "--elevation-1": shadow(0.25, 0.25, 0.8),
    "--elevation-2": shadow(1, 1, 1),
    "--elevation-3": shadow(2.5, 2.67, 1.2),
  } as CSSProperties;
}

/** "Your design system"'s card: a real Adire card in the seeds the page's style controls send. */
export function StyleCardDemo() {
  const { args } = usePreviewFrame();
  return (
    <Stage className="flex items-center justify-center px-8">
      {/* Reports its height, padding included, so the frame on the page grows to fit the card. */}
      <div ref={reportHeight} className="w-full max-w-sm py-8">
        <div style={scopeStyle(args)}>
          <Card
            variant="outline"
            className="bg-surface-raised shadow-2 transition-all duration-base"
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>New order</CardTitle>
                  <p className="text-sm text-muted">Indigo Studio</p>
                </div>
                <Badge tone="success" variant="soft" className="shrink-0">
                  Open
                </Badge>
              </div>
            </CardHeader>
            <CardBody className="flex flex-col gap-4">
              <Input label="Buyer" defaultValue="Tunde Okafor" size="md" />
              <Switch
                label="Text when ready"
                defaultChecked
                labelPlacement="start"
              />
            </CardBody>
            <CardFooter className="flex justify-end gap-2">
              <Button variant="ghost" tone="neutral">
                Cancel
              </Button>
              <Button>Save order</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </Stage>
  );
}
