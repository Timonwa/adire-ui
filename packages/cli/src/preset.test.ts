import { describe, expect, it } from "vitest";
import {
  COLORS,
  FONTS,
  GRAYS,
  type Preset,
  PresetError,
  SLIDERS,
  SLIDER_ORDER,
  STYLES,
  base64urlToBytes,
  bytesToBase64url,
  decodePreset,
  encodePreset,
  presetFromBytes,
  presetToBytes,
} from "./preset.js";

const sand: Preset = {
  style: "soft",
  sliders: {
    radius: 0.75,
    density: 0.25,
    size: 16,
    ratio: 1.15,
    shadowY: 4,
    shadowBlur: 12,
    shadowStrength: 10,
    speed: 200,
  },
  primary: { hex: "#7c5b83" },
  secondary: { hex: "#93556a" },
  base: { hex: "#83718c" },
  headingFont: { stack: "system" },
  bodyFont: { stack: "system" },
};

const listOnly: Preset = {
  ...sand,
  style: "balanced",
  primary: { tailwind: "blue" },
  secondary: { tailwind: "amber" },
  base: { tailwind: "slate" },
  headingFont: { stack: "serif" },
  bodyFont: { stack: "clean-sans" },
};

const sliderValues = (pick: "min" | "max") =>
  Object.fromEntries(
    SLIDER_ORDER.map((name) => [name, SLIDERS[name][pick]]),
  ) as Preset["sliders"];

const roundTrip = (preset: Preset) => decodePreset(encodePreset(preset));

/** Encodes a valid preset, then lets a test change its bytes. */
function codeWith(edit: (bytes: number[]) => void, preset = listOnly): string {
  const bytes = [...presetToBytes(preset)];
  edit(bytes);
  return bytesToBase64url(Uint8Array.from(bytes));
}

describe("preset round trip", () => {
  it("keeps every list choice", () => {
    for (const style of STYLES) {
      for (const [i, color] of COLORS.entries()) {
        const preset: Preset = {
          ...listOnly,
          style,
          primary: { tailwind: color },
          secondary: { tailwind: COLORS[COLORS.length - 1 - i]! },
          base: { tailwind: GRAYS[i % GRAYS.length]! },
          headingFont: { stack: FONTS[i % FONTS.length]! },
          bodyFont: { stack: FONTS[(i + 3) % FONTS.length]! },
        };
        expect(roundTrip(preset)).toEqual(preset);
      }
    }
  });

  it("keeps custom colors as lowercase hex", () => {
    expect(roundTrip(sand)).toEqual(sand);
    const upper = { ...sand, primary: { hex: "#7C5B83" } };
    expect(roundTrip(upper).primary).toEqual({ hex: "#7c5b83" });
    const edges = {
      ...sand,
      primary: { hex: "#000000" },
      base: { hex: "#ffffff" },
    };
    expect(roundTrip(edges)).toEqual(edges);
  });

  it("keeps a missing secondary color", () => {
    const preset = { ...listOnly, secondary: null };
    expect(roundTrip(preset)).toEqual(preset);
    expect(roundTrip(listOnly).secondary).not.toBeNull();
  });

  it("keeps custom font names, including non-ASCII ones", () => {
    const preset: Preset = {
      ...listOnly,
      headingFont: { custom: "Adùnní Display" },
      bodyFont: { custom: "ヒラギノ角ゴ 😀" },
    };
    expect(roundTrip(preset)).toEqual(preset);
    const longest = { ...listOnly, bodyFont: { custom: "a".repeat(255) } };
    expect(roundTrip(longest)).toEqual(longest);
  });

  it("keeps every slider's min, max and each step between", () => {
    for (const pick of ["min", "max"] as const) {
      const preset = { ...listOnly, sliders: sliderValues(pick) };
      expect(roundTrip(preset)).toEqual(preset);
    }
    for (const name of SLIDER_ORDER) {
      const { min, max, step, decimals } = SLIDERS[name];
      const count = Math.round((max - min) / step);
      expect(count).toBeLessThan(256);
      for (let n = 0; n <= count; n++) {
        const value = Number((min + n * step).toFixed(decimals));
        const preset = {
          ...listOnly,
          sliders: { ...listOnly.sliders, [name]: value },
        };
        expect(roundTrip(preset).sliders[name]).toBe(value);
      }
    }
  });
});

describe("preset code text", () => {
  it("is 20 characters with list choices and 32 with three custom colors", () => {
    expect(encodePreset(listOnly)).toHaveLength(20);
    expect(encodePreset(sand)).toHaveLength(32);
    expect(encodePreset({ ...sand, secondary: null })).toHaveLength(28);
  });

  it("matches the version 1 bytes exactly", () => {
    expect([...presetToBytes(sand)]).toEqual([
      1, 0, 30, 70, 4, 10, 4, 12, 10, 20, 255, 0x7c, 0x5b, 0x83, 255, 0x93,
      0x55, 0x6a, 255, 0x83, 0x71, 0x8c, 0, 0,
    ]);
    expect(encodePreset(sand)).toBe("AQAeRgQKBAwKFP98W4P_k1Vq_4NxjAAA");
  });

  it("uses only base64url characters", () => {
    const presets = [
      sand,
      listOnly,
      {
        ...listOnly,
        sliders: sliderValues("max"),
        bodyFont: { custom: "Ẹ̀wà Sans ✓" },
      },
    ];
    for (const preset of presets) {
      expect(encodePreset(preset)).toMatch(/^[A-Za-z0-9_-]+$/);
    }
  });

  it("converts any byte array to text and back", () => {
    for (let length = 0; length < 10; length++) {
      const bytes = Uint8Array.from({ length }, (_, i) => (i * 97 + 251) % 256);
      const text = bytesToBase64url(bytes);
      expect(text).toBe(Buffer.from(bytes).toString("base64url"));
      expect(base64urlToBytes(text)).toEqual(bytes);
    }
  });
});

describe("decodePreset errors", () => {
  const fails = (code: string, message: RegExp) => {
    expect(() => decodePreset(code)).toThrow(PresetError);
    expect(() => decodePreset(code)).toThrow(message);
  };

  it("accepts the valid code each case starts from", () => {
    expect(decodePreset(codeWith(() => {}))).toEqual(listOnly);
    expect(decodePreset(` ${encodePreset(sand)}\n`)).toEqual(sand);
  });

  it("rejects text that isn't base64url", () => {
    fails("", /empty/);
    fails("AQAe+gQK", /only letters, digits, - and _/);
    fails("AQAe=", /only letters, digits, - and _/);
    fails("AQAeR", /only letters/);
    // "AR" leaves non-zero spare bits; "AQ" is the one code for byte 1.
    fails("AR", /last character/);
  });

  it("rejects an unknown version", () => {
    fails(
      codeWith((b) => (b[0] = 2)),
      /format version 2.*reads version 1/,
    );
    fails(
      codeWith((b) => (b[0] = 0)),
      /format version 0/,
    );
  });

  it("rejects a code cut short", () => {
    const full = presetToBytes(sand);
    for (let length = 0; length < full.length; length++) {
      const code = bytesToBase64url(full.subarray(0, length));
      if (code === "") continue;
      fails(code, /cut short/);
    }
    const font = presetToBytes({ ...listOnly, bodyFont: { custom: "Indigo" } });
    fails(
      bytesToBase64url(font.subarray(0, font.length - 2)),
      /ends inside the body font name/,
    );
  });

  it("rejects out-of-range choices", () => {
    fails(
      codeWith((b) => (b[1] = STYLES.length)),
      new RegExp(`style is ${STYLES.length}`),
    );
    fails(
      codeWith((b) => (b[10] = COLORS.length)),
      /primary color is 17/,
    );
    fails(
      codeWith((b) => (b[10] = 254)),
      /primary color is 254/,
    );
    fails(
      codeWith((b) => (b[12] = GRAYS.length)),
      /base color is 5/,
    );
    fails(
      codeWith((b) => (b[13] = FONTS.length)),
      /heading font is 8/,
    );
    fails(
      codeWith((b) => (b[14] = 200)),
      /body font is 200/,
    );
  });

  it("rejects a slider step past the max", () => {
    fails(
      codeWith((b) => (b[2] = 81)),
      /radius slider is out of range \(step 81 of 80\)/,
    );
    fails(
      codeWith((b) => (b[9] = 41)),
      /speed slider is out of range/,
    );
    expect(decodePreset(codeWith((b) => (b[2] = 80))).sliders.radius).toBe(2);
  });

  it("rejects bad custom font names and extra bytes", () => {
    fails(
      codeWith((b) => b.splice(14, 1, 255, 0)),
      /body font name is empty/,
    );
    fails(
      codeWith((b) => b.splice(14, 1, 255, 1, 0xff)),
      /not valid UTF-8/,
    );
    fails(
      codeWith((b) => b.push(0)),
      /extra data after the body font/,
    );
  });
});

describe("encodePreset errors", () => {
  const fails = (preset: Preset, message: RegExp) => {
    expect(() => encodePreset(preset)).toThrow(PresetError);
    expect(() => encodePreset(preset)).toThrow(message);
  };
  const withSlider = (name: keyof Preset["sliders"], value: number) => ({
    ...listOnly,
    sliders: { ...listOnly.sliders, [name]: value },
  });

  it("rejects slider values off a step or out of range", () => {
    fails(withSlider("radius", 0.76), /steps of 0.025.*0.76 is between steps/);
    fails(withSlider("density", 0.2505), /between steps/);
    fails(withSlider("size", 18.5), /between 14 and 18; got 18.5/);
    fails(withSlider("ratio", 1.04), /between 1.05 and 1.33/);
    fails(withSlider("speed", Number.NaN), /between 0 and 400/);
    expect(() => encodePreset(withSlider("density", 0.234))).not.toThrow();
  });

  it("rejects bad hex colors", () => {
    fails(
      { ...sand, primary: { hex: "7c5b83" } },
      /primary color "7c5b83" is not a hex/,
    );
    fails({ ...sand, base: { hex: "#7c5b8" } }, /base color/);
    fails({ ...sand, secondary: { hex: "#7c5b8g" } }, /secondary color/);
  });

  it("rejects unknown list choices", () => {
    fails(
      { ...listOnly, style: "loud" as Preset["style"] },
      /Unknown style "loud"/,
    );
    fails(
      { ...listOnly, primary: { tailwind: "slate" as "red" } },
      /primary color "slate" is not one of/,
    );
    fails(
      { ...listOnly, base: { tailwind: "blue" as "gray" } },
      /base color "blue"/,
    );
    fails(
      { ...listOnly, bodyFont: { stack: "mono" as "serif" } },
      /body font "mono"/,
    );
  });

  it("rejects font names that are empty or over 255 UTF-8 bytes", () => {
    fails(
      { ...listOnly, headingFont: { custom: "" } },
      /heading font name is empty/,
    );
    // 128 two-byte characters: 128 characters but 256 bytes.
    fails(
      { ...listOnly, bodyFont: { custom: "é".repeat(128) } },
      /256 bytes as UTF-8; the most is 255/,
    );
  });
});

it("decodes bytes directly", () => {
  expect(presetFromBytes(presetToBytes(sand))).toEqual(sand);
});
