"use client";

import { useState } from "react";
import { Button } from "@/ui/base/button";
import { Toaster, type Toast } from "@/ui/components/toast";
import { ComponentDemoPanel, DemoHint, quote } from "./ComponentDemoPanel";

const FIRST_ORDER = 1041;

/** Adire's Toaster, fed from this demo alone; toasts leave on their own and wait while hovered. */
export function ToastDemo() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [count, setCount] = useState(0);
  const latest =
    count === 0 ? null : `Order A-${FIRST_ORDER + count - 1} is ready`;

  const markReady = () => {
    const title = `Order A-${FIRST_ORDER + count} is ready`;
    setCount(count + 1);
    setToasts((current) => [
      ...current,
      {
        id: `order-${count}`,
        tone: "success",
        title,
        description: "The buyer has been told.",
      },
    ]);
  };

  return (
    <ComponentDemoPanel
      bar={
        <DemoHint>
          Toasts stack in the corner, leave on their own, and wait while you
          hover
        </DemoHint>
      }
      stageClassName="flex items-start justify-center pt-8 sm:items-center sm:pt-5"
      handles={[
        "Stacking, newest last",
        "Leaving on a timer",
        "Pausing while hovered",
        "A polite announcement",
      ]}
      hears={latest ? quote(latest) : "Nothing yet. Press the button."}
    >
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
    </ComponentDemoPanel>
  );
}
