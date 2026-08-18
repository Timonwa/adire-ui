import { describe, expect, it } from "vitest";
import { initialsFromName, toneFromName } from "@/components/ui/base/avatar";

describe("initialsFromName", () => {
	it("takes the first and last word", () => {
		expect(initialsFromName("Ada Lovelace")).toBe("AL");
		expect(initialsFromName("Ada Byron Lovelace")).toBe("AL");
	});

	it("takes one letter from a single word", () => {
		expect(initialsFromName("Ada")).toBe("A");
	});

	it("has nothing to abbreviate for an empty name", () => {
		expect(initialsFromName("")).toBe("");
		expect(initialsFromName("   ")).toBe("");
	});

	it("ignores the spacing around and between the words", () => {
		expect(initialsFromName("  Ada   Lovelace  ")).toBe("AL");
		expect(initialsFromName("Ada\tLovelace")).toBe("AL");
	});

	it("keeps letters outside the Latin alphabet", () => {
		expect(initialsFromName("Ọlábísí Adéyẹmí")).toBe("ỌA");
		expect(initialsFromName("Ада Лавлейс")).toBe("АЛ");
		/* No uppercase form, so the letter stands as it is rather than vanishing. */
		expect(initialsFromName("陈 伟")).toBe("陈伟");
	});
});

describe("toneFromName", () => {
	it("gives the same name the same tone every time", () => {
		/* The documented promise: one person keeps one colour everywhere, with nothing
		   stored to make it so. */
		for (const name of ["Ada Lovelace", "Grace Hopper", "陈伟", ""]) {
			expect(toneFromName(name)).toBe(toneFromName(name));
		}
	});

	it("spreads a set of names across more than one tone", () => {
		const names = [
			"Ada Lovelace",
			"Grace Hopper",
			"Alan Turing",
			"Katherine Johnson",
			"Tim Berners-Lee",
			"Margaret Hamilton",
			"Annie Easley",
			"Mary Jackson",
		];
		const tones = new Set(names.map(toneFromName));
		expect(tones.size).toBeGreaterThan(1);
	});

	it("answers with a real tone for any name", () => {
		for (const name of ["", " ", "x", "Ada Lovelace", "🙂", "a".repeat(500)]) {
			expect(typeof toneFromName(name)).toBe("string");
			expect(toneFromName(name).length).toBeGreaterThan(0);
		}
	});
});
