import { afterEach, describe, expect, it } from "vitest";
import { applyThemeMode } from "@/components/ui/base/theme-script";

const KEY = "theme-script-test";

afterEach(() => {
	document.documentElement.removeAttribute("data-theme");
	localStorage.removeItem(KEY);
});

describe("applyThemeMode", () => {
	it("applies an explicit mode and persists the choice", () => {
		expect(applyThemeMode("dark", KEY)).toBe("dark");
		expect(document.documentElement.dataset.theme).toBe("dark");
		expect(localStorage.getItem(KEY)).toBe("dark");
	});

	it("resolves system to the OS preference but stores the choice as system", () => {
		const osPrefersDark = window.matchMedia(
			"(prefers-color-scheme: dark)",
		).matches;
		expect(applyThemeMode("system", KEY)).toBe(
			osPrefersDark ? "dark" : "light",
		);
		expect(localStorage.getItem(KEY)).toBe("system");
	});

	it("still applies the attribute when storage throws", () => {
		const setItem = Storage.prototype.setItem;
		Storage.prototype.setItem = () => {
			throw new Error("blocked");
		};
		try {
			expect(applyThemeMode("dark", KEY)).toBe("dark");
			expect(document.documentElement.dataset.theme).toBe("dark");
		} finally {
			Storage.prototype.setItem = setItem;
		}
	});
});
