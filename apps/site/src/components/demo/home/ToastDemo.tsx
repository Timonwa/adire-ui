"use client";

import { useState } from "react";
import { Button } from "@adire/release/ui/base/button";
import { Toaster, type Toast } from "@adire/release/ui/components/toast";
import { Stage } from "../Stage";
import { usePreviewFrame, useReportToPage } from "../use-preview-frame";
import { toastTitle } from "./landing-demo.data";

/** Adire's Toaster, fed from this demo alone, in the corner of its own frame; toasts leave on their own and wait while hovered. */
export function ToastDemo() {
  usePreviewFrame();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [count, setCount] = useState(0);
  useReportToPage({ latest: count === 0 ? null : toastTitle(count - 1) });

  const markReady = () => {
    setCount(count + 1);
    setToasts((current) => [
      ...current,
      {
        id: `order-${count}`,
        tone: "success",
        title: toastTitle(count),
        description: "The buyer has been told.",
      },
    ]);
  };

  return (
    <Stage className="flex items-start justify-center p-5 pt-8 text-sm text-text sm:items-center sm:pt-5">
      <Button className="shadow-cta" onClick={markReady}>
        Mark an order ready
      </Button>
      <Toaster
        label="Order updates"
        max={3}
        duration={4000}
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((current) => current.filter((item) => item.id !== id))
        }
      />
    </Stage>
  );
}
