import { describe, expect, it } from "vitest";
import { getInitialsFromName, getAvatarToneFromName } from "@/ui/base/avatar";

describe("getInitialsFromName", () => {
  it("takes the first and last word", () => {
    expect(getInitialsFromName("Ada Lovelace")).toBe("AL");
    expect(getInitialsFromName("Ada Byron Lovelace")).toBe("AL");
  });

  it("takes one letter from a single word", () => {
    expect(getInitialsFromName("Ada")).toBe("A");
  });

  it("has nothing to abbreviate for an empty name", () => {
    expect(getInitialsFromName("")).toBe("");
    expect(getInitialsFromName("   ")).toBe("");
  });

  it("skips leading punctuation to reach the first letter", () => {
    expect(getInitialsFromName("(Ada) Lovelace")).toBe("AL");
  });

  it("keeps a character made of several code points whole", () => {
    expect(getInitialsFromName("Émile Zola")).toBe("ÉZ");
    /* A surrogate pair, which [0] would split in half. */
    expect(getInitialsFromName("𝒜da Lovelace")).toBe("𝒜L");
  });

  it("takes only the first letter of a two-letter capital", () => {
    expect(getInitialsFromName("ßeta")).toBe("S");
  });

  it("applies a locale's casing when asked", () => {
    expect(getInitialsFromName("ışıl ince", { locale: "tr" })).toBe("Iİ");
  });

  it("ignores the spacing around and between the words", () => {
    expect(getInitialsFromName("  Ada   Lovelace  ")).toBe("AL");
    expect(getInitialsFromName("Ada\tLovelace")).toBe("AL");
  });

  it("keeps letters outside the Latin alphabet", () => {
    expect(getInitialsFromName("Ọlábísí Adéyẹmí")).toBe("ỌA");
    expect(getInitialsFromName("Ада Лавлейс")).toBe("АЛ");
    /* No uppercase form, so the letter stands as it is rather than vanishing. */
    expect(getInitialsFromName("陈 伟")).toBe("陈伟");
  });
});

describe("getAvatarToneFromName", () => {
  it("gives the same name the same tone every time", () => {
    /* The documented promise: one person keeps one color everywhere, with nothing
		   stored to make it so. */
    for (const name of ["Ada Lovelace", "Grace Hopper", "陈伟", ""]) {
      expect(getAvatarToneFromName(name)).toBe(getAvatarToneFromName(name));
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
    /* Called with the name alone: passed straight to map, the index would land in the options. */
    const tones = new Set(names.map((name) => getAvatarToneFromName(name)));
    expect(tones.size).toBeGreaterThan(1);
  });

  it("picks only from the tones it's given", () => {
    const names = [
      "Ada Lovelace",
      "Grace Hopper",
      "Alan Turing",
      "Mary Jackson",
    ];
    for (const name of names) {
      expect(["primary", "secondary"]).toContain(
        getAvatarToneFromName(name, { tones: ["primary", "secondary"] }),
      );
    }
    /* Without the option, some of these names land outside that pair. */
    expect(
      names.some(
        (name) =>
          !["primary", "secondary"].includes(getAvatarToneFromName(name)),
      ),
    ).toBe(true);
  });

  it("picks neutral from an empty list of tones", () => {
    expect(getAvatarToneFromName("Ada Lovelace", { tones: [] })).toBe(
      "neutral",
    );
  });

  it("answers with a real tone for any name", () => {
    for (const name of ["", " ", "x", "Ada Lovelace", "🙂", "a".repeat(500)]) {
      expect(typeof getAvatarToneFromName(name)).toBe("string");
      expect(getAvatarToneFromName(name).length).toBeGreaterThan(0);
    }
  });
});

describe("getInitialsFromName with no name", () => {
  it("gives no initials for null, undefined or null options", () => {
    expect(getInitialsFromName(null)).toBe("");
    expect(getInitialsFromName(undefined)).toBe("");
    expect(getInitialsFromName("Ada Lovelace", null)).toBe("AL");
  });
});
