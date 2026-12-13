// Placeholder test: proves only that the test runner and TypeScript setup work.
// It checks no behaviour. Delete it with src/index.ts when real code lands.

import { expect, it } from "vitest";
import { PLACEHOLDER } from "../src/index.js";

it("toolchain can import and run TypeScript from src", () => {
  expect(PLACEHOLDER).toBe(true);
});
