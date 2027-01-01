import type { CSSProperties } from "react";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Switch } from "@/ui/base/switch";
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/composites/card";
import type { StyleSeeds } from "@/lib/types";

/* The theme derives its corner and shadow steps on :root, so a scope that changes the
   seeds restates the steps from them, as the theme file writes each one. */
function scopeStyle({
  radius,
  density,
  depth,
}: Pick<StyleSeeds, "radius" | "density" | "depth">): CSSProperties {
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

/** The theme section's card: a real Adire UI card in the seeds the style controls beside it choose. */
export function StyleCardPreview({ seeds }: { seeds: StyleSeeds }) {
  return (
    <div className="flex min-h-80 items-center justify-center px-8">
      <div className="w-full max-w-sm py-8" style={scopeStyle(seeds)}>
        <Card variant="raised">
          <CardHeader action={<Badge tone="success">Open</Badge>}>
            <CardTitle>New order</CardTitle>
            <CardDescription className="text-sm">Indigo Studio</CardDescription>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <Input label="Buyer" defaultValue="Tunde Okafor" />
            <Switch
              label="Text when ready"
              defaultChecked
              labelPlacement="start"
            />
          </CardBody>
          <CardFooter className="justify-end">
            <Button variant="ghost" tone="neutral">
              Cancel
            </Button>
            <Button>Save order</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
