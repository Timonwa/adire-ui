---
"adire-ui-registry": minor
---

Timeline is a new component for items in order beside content of your own: the steps of a how-to, numbered, or events by date with `marker="dot"`, and an `icon` on any item in place of its marker. It replaces Stepper's `StepperList` and `StepperItem`: import `Timeline` and `TimelineItem` from `@/ui/composites/timeline` instead, and rename their slots from `stepper-list`, `stepper-item`, `stepper-indicator`, `stepper-separator` and `stepper-content` to `timeline`, `timeline-item`, `timeline-marker`, `timeline-rule` and `timeline-content`. Stepper keeps its flow of finished, current and upcoming steps.
