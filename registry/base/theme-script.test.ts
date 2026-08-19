import { afterEach, describe, expect, it } from "vitest";
import { applyMode } from "@/components/ui/base/theme-script";

const KEY = "theme-script-test";

afterEach(() => {
	document.documentElement.removeAttribute("data-mode");
	localStorage.removeItem(KEY);
});

describe("applyMode", () => {
	it("applies an explicit mode and persists the choice", () => {
		expect(applyMode("dark", KEY)).toBe("dark");
		expect(document.documentElement.dataset.mode).toBe("dark");
		expect(localStorage.getItem(KEY)).toBe("dark");
	});

	it("resolves system to the OS preference but stores the choice as system", () => {
		const osPrefersDark = window.matchMedia(
			"(prefers-color-scheme: dark)",
		).matches;
		expect(applyMode("system", KEY)).toBe(osPrefersDark ? "dark" : "light");
		expect(localStorage.getItem(KEY)).toBe("system");
	});

	it("still applies the attribute when storage throws", () => {
		const setItem = Storage.prototype.setItem;
		Storage.prototype.setItem = () => {
			throw new Error("blocked");
		};
		try {
			expect(applyMode("dark", KEY)).toBe("dark");
			expect(document.documentElement.dataset.mode).toBe("dark");
		} finally {
			Storage.prototype.setItem = setItem;
		}
	});
});
