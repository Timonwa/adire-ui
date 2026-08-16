import { beforeAll } from "vitest";
import { setProjectAnnotations } from "@storybook/react-vite";
import * as projectAnnotations from "./preview";

// Apply the preview's decorators/parameters (theme, a11y gate) to test runs.
const project = setProjectAnnotations([projectAnnotations]);

beforeAll(project.beforeAll);
