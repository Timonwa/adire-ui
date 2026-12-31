"use client";

import { useId } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { SegmentedControl } from "@/ui/composites/segmented-control";
import { isPreviewWidth, type PreviewWidth } from "@/lib/constants";

/** Desktop, tablet and phone widths, as icons with names for screen readers. */
export function WidthPicker({
  value,
  onValueChange,
}: {
  value: PreviewWidth;
  onValueChange: (width: PreviewWidth) => void;
}) {
  const name = useId();
  return (
    <SegmentedControl
      label="Preview width"
      hideLabel
      hideOptionLabels
      name={name}
      size="xs"
      className="[&_:checked+label]:text-heading"
      value={value}
      onValueChange={(next) => {
        if (isPreviewWidth(next)) onValueChange(next);
      }}
      options={[
        { value: "desktop", label: "Desktop width", icon: <Monitor /> },
        { value: "tablet", label: "Tablet width", icon: <Tablet /> },
        { value: "phone", label: "Phone width", icon: <Smartphone /> },
      ]}
    />
  );
}
