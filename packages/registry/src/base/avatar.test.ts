import { describe, expect, it } from "vitest";
import { getAvatarColorFromName, getInitialsFromName } from "@/ui/base/avatar";

describe("getInitialsFromName", () => {
  it("takes the first and last word", () => {
    expect(getInitialsFromName("Adeola Lawal")).toBe("AL");
    expect(getInitialsFromName("Adeola Bisi Lawal")).toBe("AL");
  });

  it("takes one letter from a single word", () => {
    expect(getInitialsFromName("Adeola")).toBe("A");
  });

  it("has nothing to abbreviate for an empty name", () => {
    expect(getInitialsFromName("")).toBe("");
    expect(getInitialsFromName("   ")).toBe("");
  });

  it("skips leading punctuation to reach the first letter", () => {
    expect(getInitialsFromName("(Adeola) Lawal")).toBe("AL");
  });

  it("keeps a character made of several code points whole", () => {
    expect(getInitialsFromName("Émile Zola")).toBe("ÉZ");
    /* A surrogate pair, which [0] would split in half. */
    expect(getInitialsFromName("𝒜deola Lawal")).toBe("𝒜L");
  });

  it("takes only the first letter of a two-letter capital", () => {
    expect(getInitialsFromName("ßeta")).toBe("S");
  });

  it("applies a locale's casing when asked", () => {
    expect(getInitialsFromName("ışıl ince", { locale: "tr" })).toBe("Iİ");
  });

  it("ignores the spacing around and between the words", () => {
    expect(getInitialsFromName("  Adeola   Lawal  ")).toBe("AL");
    expect(getInitialsFromName("Adeola\tLovelace")).toBe("AL");
  });

  it("keeps letters outside the Latin alphabet", () => {
    expect(getInitialsFromName("Ọlábísí Adéyẹmí")).toBe("ỌA");
    expect(getInitialsFromName("Ада Лавлейс")).toBe("АЛ");
    /* No uppercase form, so the letter stands as it is rather than vanishing. */
    expect(getInitialsFromName("陈 伟")).toBe("陈伟");
  });
});

/* A CSS color as the browser paints it, so any syntax comes back as red, green and blue. */
function paint(color: string): number[] {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) throw new Error("No canvas");
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

function contrastWithWhite(color: string): number {
  const [r = 0, g = 0, b = 0] = paint(color).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

const manyNames = Array.from({ length: 1000 }, (_, index) => `Dyer ${index}`);

describe("getAvatarColorFromName", () => {
  it("gives the same name the same color, however it's typed", () => {
    /* The documented promise: one person keeps one color everywhere, with nothing
       stored to make it so. */
    const color = getAvatarColorFromName("Adeola Lawal");
    expect(getAvatarColorFromName("Adeola Lawal")).toBe(color);
    expect(getAvatarColorFromName("  adeola lawal ")).toBe(color);
    expect(getAvatarColorFromName("Adeola Lawan")).not.toBe(color);
  });

  it("rarely gives two people the same color", () => {
    const colors = new Set(manyNames.map(getAvatarColorFromName));
    expect(colors.size).toBeGreaterThan(990);
  });

  it("uses the whole color wheel", () => {
    const tenths = new Set(
      manyNames.map((name) => {
        const hue = /([\d.]+)\)$/.exec(getAvatarColorFromName(name))?.[1];
        return Math.floor(Number(hue) / 10);
      }),
    );
    expect(tenths.size).toBe(36);
  });

  it("keeps white text readable on every color (WCAG AA)", () => {
    const lowest = Math.min(
      ...manyNames.map((name) =>
        contrastWithWhite(getAvatarColorFromName(name)),
      ),
    );
    expect(lowest).toBeGreaterThanOrEqual(4.5);
    /* The measure itself can fail: white on a light color is under. */
    expect(contrastWithWhite("oklch(0.8 0.1 90)")).toBeLessThan(4.5);
  });

  it("answers for any text", () => {
    for (const name of ["", " ", "陈伟", "🙂", "a".repeat(500)]) {
      expect(CSS.supports("color", getAvatarColorFromName(name))).toBe(true);
    }
  });
});

describe("getInitialsFromName with no name", () => {
  it("gives no initials for null, undefined or null options", () => {
    expect(getInitialsFromName(null)).toBe("");
    expect(getInitialsFromName(undefined)).toBe("");
    expect(getInitialsFromName("Adeola Lawal", null)).toBe("AL");
  });
});
