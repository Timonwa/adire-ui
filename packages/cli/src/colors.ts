/**
 * The Colors section of a theme, generated from three choices: Primary,
 * Secondary (or none, which uses Base) and Base. Each choice is a named
 * preset or a custom hex. A preset is recorded data: its ramp and the step
 * every role takes, looked up, never calculated. Only a custom hex is
 * measured, with the same rules the presets were recorded with. Pure: no file
 * or network access, so the theme builder can run the same code in the browser.
 */

import {
  type Rgb,
  fitsSrgb,
  formatOklch,
  oklchToRgb,
  parseOklch,
  rgbToOklch,
  toLinear,
} from "./oklch.js";

export type ColorChoice = { preset: string } | { hex: string };

export interface ColorInput {
  primary: ColorChoice;
  /** null: "None, uses Base". */
  secondary: ColorChoice | null;
  base: ColorChoice;
}

export const STEPS = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;
export type Step = (typeof STEPS)[number];

/** One `oklch()` color per step, in STEPS order. */
export type Ramp = readonly string[];

export interface Modes<T> {
  light: T;
  dark: T;
  contrastLight: T;
  contrastDark: T;
}

/** The steps a primary or secondary tone's roles take in one mode. */
export interface ToneSteps {
  fill: Step;
  strong: Step;
  text: Step;
  link: Step;
  linkHover: Step;
}

/** The steps the base ramp's roles take in one mode. */
export interface BaseSteps {
  text: Step;
  muted: Step;
  subtle: Step;
  borderStrong: Step;
  neutral: Step;
  neutralStrong: Step;
}

export interface HuePreset extends Modes<ToneSteps> {
  ramp: Ramp;
}

export interface GrayPreset {
  ramp: Ramp;
  /* The dark page and raised surface, a shade either side of base-950. */
  darkBg: string;
  darkRaised: string;
  /** The secondary tone when Secondary is none. */
  tone: Modes<ToneSteps>;
  base: Modes<BaseSteps>;
}

const MODES = ["light", "dark", "contrastLight", "contrastDark"] as const;
type ModeName = (typeof MODES)[number];

/* The named options. Ramps are Tailwind CSS 4.3.3's palettes, which hold
   colors more vivid than sRGB on screens that show them; the role steps were
   recorded once with measureTone and measureBase, at the strictest result
   over every base option, so any pairing passes. */
// prettier-ignore
export const HUE_PRESETS: Readonly<Record<string, HuePreset>> = {
  red: {
    ramp: ["oklch(97.1% 0.013 17.38)", "oklch(93.6% 0.032 17.717)", "oklch(88.5% 0.062 18.334)", "oklch(80.8% 0.114 19.571)", "oklch(70.4% 0.191 22.216)", "oklch(63.7% 0.237 25.331)", "oklch(57.7% 0.245 27.325)", "oklch(50.5% 0.213 27.518)", "oklch(44.4% 0.177 26.899)", "oklch(39.6% 0.141 25.723)", "oklch(25.8% 0.092 26.042)"],
    light: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  orange: {
    ramp: ["oklch(98% 0.016 73.684)", "oklch(95.4% 0.038 75.164)", "oklch(90.1% 0.076 70.697)", "oklch(83.7% 0.128 66.29)", "oklch(75% 0.183 55.934)", "oklch(70.5% 0.213 47.604)", "oklch(64.6% 0.222 41.116)", "oklch(55.3% 0.195 38.402)", "oklch(47% 0.157 37.304)", "oklch(40.8% 0.123 38.172)", "oklch(26.6% 0.079 36.259)"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  amber: {
    ramp: ["oklch(98.7% 0.022 95.277)", "oklch(96.2% 0.059 95.617)", "oklch(92.4% 0.12 95.746)", "oklch(87.9% 0.169 91.605)", "oklch(82.8% 0.189 84.429)", "oklch(76.9% 0.188 70.08)", "oklch(66.6% 0.179 58.318)", "oklch(55.5% 0.163 48.998)", "oklch(47.3% 0.137 46.201)", "oklch(41.4% 0.112 45.904)", "oklch(27.9% 0.077 45.635)"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  yellow: {
    ramp: ["oklch(98.7% 0.026 102.212)", "oklch(97.3% 0.071 103.193)", "oklch(94.5% 0.129 101.54)", "oklch(90.5% 0.182 98.111)", "oklch(85.2% 0.199 91.936)", "oklch(79.5% 0.184 86.047)", "oklch(68.1% 0.162 75.834)", "oklch(55.4% 0.135 66.442)", "oklch(47.6% 0.114 61.907)", "oklch(42.1% 0.095 57.708)", "oklch(28.6% 0.066 53.813)"],
    light: { fill: 700, strong: 800, text: 800, link: 800, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 900, strong: 950, text: 950, link: 900, linkHover: 950 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  lime: {
    ramp: ["oklch(98.6% 0.031 120.757)", "oklch(96.7% 0.067 122.328)", "oklch(93.8% 0.127 124.321)", "oklch(89.7% 0.196 126.665)", "oklch(84.1% 0.238 128.85)", "oklch(76.8% 0.233 130.85)", "oklch(64.8% 0.2 131.684)", "oklch(53.2% 0.157 131.589)", "oklch(45.3% 0.124 130.933)", "oklch(40.5% 0.101 131.063)", "oklch(27.4% 0.072 132.109)"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  green: {
    ramp: ["oklch(98.2% 0.018 155.826)", "oklch(96.2% 0.044 156.743)", "oklch(92.5% 0.084 155.995)", "oklch(87.1% 0.15 154.449)", "oklch(79.2% 0.209 151.711)", "oklch(72.3% 0.219 149.579)", "oklch(62.7% 0.194 149.214)", "oklch(52.7% 0.154 150.069)", "oklch(44.8% 0.119 151.328)", "oklch(39.3% 0.095 152.535)", "oklch(26.6% 0.065 152.934)"],
    light: { fill: 700, strong: 800, text: 800, link: 800, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  emerald: {
    ramp: ["oklch(97.9% 0.021 166.113)", "oklch(95% 0.052 163.051)", "oklch(90.5% 0.093 164.15)", "oklch(84.5% 0.143 164.978)", "oklch(76.5% 0.177 163.223)", "oklch(69.6% 0.17 162.48)", "oklch(59.6% 0.145 163.225)", "oklch(50.8% 0.118 165.612)", "oklch(43.2% 0.095 166.913)", "oklch(37.8% 0.077 168.94)", "oklch(26.2% 0.051 172.552)"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  teal: {
    ramp: ["oklch(98.4% 0.014 180.72)", "oklch(95.3% 0.051 180.801)", "oklch(91% 0.096 180.426)", "oklch(85.5% 0.138 181.071)", "oklch(77.7% 0.152 181.912)", "oklch(70.4% 0.14 182.503)", "oklch(60% 0.118 184.704)", "oklch(51.1% 0.096 186.391)", "oklch(43.7% 0.078 188.216)", "oklch(38.6% 0.063 188.416)", "oklch(27.7% 0.046 192.524)"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  cyan: {
    ramp: ["oklch(98.4% 0.019 200.873)", "oklch(95.6% 0.045 203.388)", "oklch(91.7% 0.08 205.041)", "oklch(86.5% 0.127 207.078)", "oklch(78.9% 0.154 211.53)", "oklch(71.5% 0.143 215.221)", "oklch(60.9% 0.126 221.723)", "oklch(52% 0.105 223.128)", "oklch(45% 0.085 224.283)", "oklch(39.8% 0.07 227.392)", "oklch(30.2% 0.056 229.695)"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  sky: {
    ramp: ["oklch(97.7% 0.013 236.62)", "oklch(95.1% 0.026 236.824)", "oklch(90.1% 0.058 230.902)", "oklch(82.8% 0.111 230.318)", "oklch(74.6% 0.16 232.661)", "oklch(68.5% 0.169 237.323)", "oklch(58.8% 0.158 241.966)", "oklch(50% 0.134 242.749)", "oklch(44.3% 0.11 240.79)", "oklch(39.1% 0.09 240.876)", "oklch(29.3% 0.066 243.157)"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  blue: {
    ramp: ["oklch(97% 0.014 254.604)", "oklch(93.2% 0.032 255.585)", "oklch(88.2% 0.059 254.128)", "oklch(80.9% 0.105 251.813)", "oklch(70.7% 0.165 254.624)", "oklch(62.3% 0.214 259.815)", "oklch(54.6% 0.245 262.881)", "oklch(48.8% 0.243 264.376)", "oklch(42.4% 0.199 265.638)", "oklch(37.9% 0.146 265.522)", "oklch(28.2% 0.091 267.935)"],
    light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  indigo: {
    ramp: ["oklch(96.2% 0.018 272.314)", "oklch(93% 0.034 272.788)", "oklch(87% 0.065 274.039)", "oklch(78.5% 0.115 274.713)", "oklch(67.3% 0.182 276.935)", "oklch(58.5% 0.233 277.117)", "oklch(51.1% 0.262 276.966)", "oklch(45.7% 0.24 277.023)", "oklch(39.8% 0.195 277.366)", "oklch(35.9% 0.144 278.697)", "oklch(25.7% 0.09 281.288)"],
    light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 700, strong: 800, text: 900, link: 700, linkHover: 800 },
    contrastDark: { fill: 300, strong: 200, text: 200, link: 300, linkHover: 200 },
  },
  violet: {
    ramp: ["oklch(96.9% 0.016 293.756)", "oklch(94.3% 0.029 294.588)", "oklch(89.4% 0.057 293.283)", "oklch(81.1% 0.111 293.571)", "oklch(70.2% 0.183 293.541)", "oklch(60.6% 0.25 292.717)", "oklch(54.1% 0.281 293.009)", "oklch(49.1% 0.27 292.581)", "oklch(43.2% 0.232 292.759)", "oklch(38% 0.189 293.745)", "oklch(28.3% 0.141 291.089)"],
    light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 700, strong: 800, text: 950, link: 800, linkHover: 800 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  purple: {
    ramp: ["oklch(97.7% 0.014 308.299)", "oklch(94.6% 0.033 307.174)", "oklch(90.2% 0.063 306.703)", "oklch(82.7% 0.119 306.383)", "oklch(71.4% 0.203 305.504)", "oklch(62.7% 0.265 303.9)", "oklch(55.8% 0.288 302.321)", "oklch(49.6% 0.265 301.924)", "oklch(43.8% 0.218 303.724)", "oklch(38.1% 0.176 304.987)", "oklch(29.1% 0.149 302.717)"],
    light: { fill: 600, strong: 700, text: 800, link: 600, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 700, strong: 800, text: 950, link: 800, linkHover: 800 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  fuchsia: {
    ramp: ["oklch(97.7% 0.017 320.058)", "oklch(95.2% 0.037 318.852)", "oklch(90.3% 0.076 319.62)", "oklch(83.3% 0.145 321.434)", "oklch(74% 0.238 322.16)", "oklch(66.7% 0.295 322.15)", "oklch(59.1% 0.293 322.896)", "oklch(51.8% 0.253 323.949)", "oklch(45.2% 0.211 324.591)", "oklch(40.1% 0.17 325.612)", "oklch(29.3% 0.136 325.661)"],
    light: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  pink: {
    ramp: ["oklch(97.1% 0.014 343.198)", "oklch(94.8% 0.028 342.258)", "oklch(89.9% 0.061 343.231)", "oklch(82.3% 0.12 346.018)", "oklch(71.8% 0.202 349.761)", "oklch(65.6% 0.241 354.308)", "oklch(59.2% 0.249 0.584)", "oklch(52.5% 0.223 3.958)", "oklch(45.9% 0.187 3.815)", "oklch(40.8% 0.153 2.432)", "oklch(28.4% 0.109 3.907)"],
    light: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  rose: {
    ramp: ["oklch(96.9% 0.015 12.422)", "oklch(94.1% 0.03 12.58)", "oklch(89.2% 0.058 10.001)", "oklch(81% 0.117 11.638)", "oklch(71.2% 0.194 13.428)", "oklch(64.5% 0.246 16.439)", "oklch(58.6% 0.253 17.585)", "oklch(51.4% 0.222 16.935)", "oklch(45.5% 0.188 13.697)", "oklch(41% 0.159 10.272)", "oklch(27.1% 0.105 12.094)"],
    light: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
};

// prettier-ignore
export const GRAY_PRESETS: Readonly<Record<string, GrayPreset>> = {
  neutral: {
    ramp: ["oklch(98.5% 0 none)", "oklch(97% 0 none)", "oklch(92.2% 0 none)", "oklch(87% 0 none)", "oklch(70.8% 0 none)", "oklch(55.6% 0 none)", "oklch(43.9% 0 none)", "oklch(37.1% 0 none)", "oklch(26.9% 0 none)", "oklch(20.5% 0 none)", "oklch(14.5% 0 none)"],
    darkBg: "oklch(11.49% 0 0)",
    darkRaised: "oklch(17.76% 0 0)",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 600, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
  stone: {
    ramp: ["oklch(98.5% 0.001 106.423)", "oklch(97% 0.001 106.424)", "oklch(92.3% 0.003 48.717)", "oklch(86.9% 0.005 56.366)", "oklch(70.9% 0.01 56.259)", "oklch(55.3% 0.013 58.071)", "oklch(44.4% 0.011 73.639)", "oklch(37.4% 0.01 67.558)", "oklch(26.8% 0.007 34.298)", "oklch(21.6% 0.006 56.043)", "oklch(14.7% 0.004 49.25)"],
    darkBg: "oklch(11.61% 0.00443 70.64)",
    darkRaised: "oklch(18.38% 0.00518 67.5)",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 600, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
  zinc: {
    ramp: ["oklch(98.5% 0 none)", "oklch(96.7% 0.001 286.375)", "oklch(92% 0.004 286.32)", "oklch(87.1% 0.006 286.286)", "oklch(70.5% 0.015 286.067)", "oklch(55.2% 0.016 285.938)", "oklch(44.2% 0.017 285.786)", "oklch(37% 0.013 285.805)", "oklch(27.4% 0.006 286.033)", "oklch(21% 0.006 285.885)", "oklch(14.1% 0.005 285.823)"],
    darkBg: "oklch(11.56% 0.00322 285.88)",
    darkRaised: "oklch(17.85% 0.00407 285.98)",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 600, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
  gray: {
    ramp: ["oklch(98.5% 0.002 247.839)", "oklch(96.7% 0.003 264.542)", "oklch(92.8% 0.006 264.531)", "oklch(87.2% 0.01 258.338)", "oklch(70.7% 0.022 261.325)", "oklch(55.1% 0.027 264.364)", "oklch(44.6% 0.03 256.802)", "oklch(37.3% 0.034 259.733)", "oklch(27.8% 0.033 256.848)", "oklch(21% 0.034 264.665)", "oklch(13% 0.028 261.692)"],
    darkBg: "oklch(10.04% 0.02869 263.36)",
    darkRaised: "oklch(17.43% 0.02879 264.7)",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
  slate: {
    ramp: ["oklch(98.4% 0.003 247.858)", "oklch(96.8% 0.007 247.896)", "oklch(92.9% 0.013 255.508)", "oklch(86.9% 0.022 252.894)", "oklch(70.4% 0.04 256.788)", "oklch(55.4% 0.046 257.417)", "oklch(44.6% 0.043 257.281)", "oklch(37.2% 0.044 257.287)", "oklch(27.9% 0.041 260.031)", "oklch(20.8% 0.042 265.755)", "oklch(12.9% 0.042 264.695)"],
    darkBg: "oklch(10.72% 0.04076 266.42)",
    darkRaised: "oklch(17.43% 0.04055 268.69)",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
};

/** What a hue option's swatch shows: the light-mode fill it uses. */
export const PRESET_SWATCHES: Readonly<Record<string, string>> =
  Object.fromEntries(
    Object.entries(HUE_PRESETS).map(([name, preset]) => [
      name,
      preset.ramp[STEPS.indexOf(preset.light.fill)] ?? "",
    ]),
  );

/** What a base option's swatch shows: its 500. */
export const GRAY_SWATCHES: Readonly<Record<string, string>> =
  Object.fromEntries(
    Object.entries(GRAY_PRESETS).map(([name, preset]) => [
      name,
      preset.ramp[STEPS.indexOf(500)] ?? "",
    ]),
  );

/* OKLCH lightness and relative chroma per step, averaged over the hue presets
   and over the gray presets (Tailwind CSS's palettes), so a custom ramp lands
   where a preset would and its roles take the same steps. */
interface Ladder {
  lightness: readonly number[];
  chroma: readonly number[];
}
// prettier-ignore
const HUE_LADDER: Ladder = {
  lightness: [0.977, 0.95, 0.905, 0.84, 0.754, 0.683, 0.598, 0.515, 0.446, 0.395, 0.278],
  chroma: [0.08, 0.2, 0.38, 0.63, 0.86, 0.95, 0.93, 0.81, 0.67, 0.54, 0.38],
};
// prettier-ignore
const GRAY_LADDER: Ladder = {
  lightness: [0.985, 0.968, 0.924, 0.87, 0.707, 0.553, 0.443, 0.372, 0.274, 0.21, 0.138],
  chroma: [0.04, 0.08, 0.19, 0.3, 0.63, 0.75, 0.73, 0.7, 0.55, 0.55, 0.47],
};
const MAX_CHROMA = 0.3;

function parseHex(hex: string): Rgb {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match?.[1]) throw new Error(`"${hex}" isn't a hex color like #7c5b83.`);
  let digits = match[1];
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join("");
  return [0, 2, 4].map((i) =>
    Number.parseInt(digits.slice(i, i + 2), 16),
  ) as Rgb;
}

const toHex = (rgb: Rgb) =>
  `#${rgb
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

/** A hex or `oklch()` color as an ordinary sRGB screen shows it. */
function toRgb(color: string): Rgb {
  const oklch = parseOklch(color);
  return oklch
    ? oklchToRgb(oklch.lightness, oklch.chroma, oklch.hue)
    : parseHex(color);
}

/** A hex or `oklch()` color as the hex an ordinary sRGB screen shows, for a field that takes only hex. */
export const colorToHex = (color: string): string => toHex(toRgb(color));

/* Lowers chroma until the color fits sRGB, keeping its lightness and hue, so a
   custom ramp looks the same on every screen. */
function fitOklch(L: number, C: number, H: number): string {
  let chroma = C;
  if (!fitsSrgb(L, chroma, H)) {
    let [low, high] = [0, C];
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (fitsSrgb(L, mid, H)) low = mid;
      else high = mid;
    }
    chroma = low;
  }
  return formatOklch(L, chroma, H);
}

/** A custom hex's ramp: the hex itself at its nearest step, the rest along the ladder in its hue. */
function rampFromHex(hex: string, ladder: Ladder): Ramp {
  const [L, C, H] = rgbToOklch(parseHex(hex));
  let anchor = 0;
  ladder.lightness.forEach((step, i) => {
    if (Math.abs(step - L) < Math.abs((ladder.lightness[anchor] ?? 0) - L))
      anchor = i;
  });
  const peak = Math.min(MAX_CHROMA, C / (ladder.chroma[anchor] ?? 1));
  return ladder.lightness.map((stepL, i) =>
    i === anchor
      ? formatOklch(L, C, H)
      : fitOklch(stepL, peak * (ladder.chroma[i] ?? 0), H),
  );
}

/* ---- Contrast, measured the way `adire-ui theme check` measures it ---- */

const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map(toLinear) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (high + 0.05) / (low + 0.05);
};
/** A translucent color composited over an opaque one. */
const over = (color: Rgb, alpha: number, under: Rgb): Rgb =>
  color.map((c, i) => c * alpha + (under[i] ?? 0) * (1 - alpha)) as Rgb;

/** The first candidate that passes, else the last one: the strongest on offer. */
function pick(
  candidates: number[],
  passes: (index: number) => boolean,
): number {
  return candidates.find(passes) ?? candidates[candidates.length - 1] ?? 0;
}

/* ---- Fixed parts: status hues, tints and status roles, as template.css has them ---- */

// prettier-ignore
const STATUS_RAMPS: Record<string, Ramp> = {
  success: ["oklch(97.55% 0.00989 155.1)", "oklch(94.22% 0.02403 155.14)", "oklch(88.56% 0.04678 154.94)", "oklch(79.86% 0.07984 155.02)", "oklch(68.87% 0.11076 153.89)", "oklch(58.9% 0.11989 152.54)", "oklch(51.33% 0.11254 152.48)", "oklch(43.98% 0.09353 153.27)", "oklch(38.09% 0.07455 154.25)", "oklch(33.55% 0.06112 155.73)", "oklch(23.56% 0.04146 156.56)"],
  warning: ["oklch(98% 0.01546 86.42)", "oklch(94.71% 0.04504 90.39)", "oklch(89.04% 0.09158 90.38)", "oklch(83.34% 0.12949 87.56)", "oklch(77.61% 0.1437 80.7)", "oklch(69.54% 0.13987 72.7)", "oklch(59.46% 0.12491 65.83)", "oklch(49.17% 0.10692 57.7)", "oklch(42.61% 0.08957 53.04)", "oklch(37.51% 0.07463 50.29)", "oklch(25.53% 0.05282 47.8)"],
  danger: ["oklch(97.09% 0.0098 25.07)", "oklch(93.74% 0.02213 24.44)", "oklch(88.51% 0.04203 23.45)", "oklch(80.3% 0.07606 23.94)", "oklch(69.5% 0.12528 25.59)", "oklch(60.41% 0.16066 27.85)", "oklch(50.13% 0.17832 28.7)", "oklch(45.33% 0.16613 27.03)", "oklch(39.98% 0.14078 25.16)", "oklch(36.04% 0.11722 22.91)", "oklch(23.86% 0.07744 23.27)"],
  info: ["oklch(97.28% 0.00834 236.56)", "oklch(94.2% 0.01846 237.77)", "oklch(88.37% 0.03633 236.53)", "oklch(79.06% 0.06618 236.14)", "oklch(68.02% 0.0968 237.69)", "oklch(59.07% 0.10966 240.41)", "oklch(50.81% 0.10375 243.42)", "oklch(43.68% 0.08732 243.96)", "oklch(39.04% 0.071 242.93)", "oklch(35.17% 0.0579 244.11)", "oklch(26.69% 0.03902 241.35)"],
};
// prettier-ignore
const TINTS = ["oklch(72.67% 0.00714 286.22)", "oklch(45.93% 0.01124 285.95)", "oklch(55.48% 0.06253 58.14)", "oklch(63.28% 0.1368 52.48)", "oklch(73.2% 0.14269 85.16)", "oklch(58.9% 0.11989 152.54)", "oklch(60.24% 0.0846 191.04)", "oklch(59.07% 0.10966 240.41)", "oklch(56.14% 0.1189 310.81)", "oklch(61.56% 0.13564 350.85)", "oklch(60.41% 0.16066 27.85)"];

type Declarations = [name: string, value: string][];

const mix = (variable: string, percent: number) =>
  `color-mix(in srgb, var(${variable}) ${percent}%, transparent)`;

const STATUS_LIGHT: Declarations = [
  ["--success", "var(--color-success-600)"],
  ["--success-strong", "var(--color-success-700)"],
  ["--success-soft", mix("--color-success-600", 14)],
  ["--on-success", "#ffffff"],
  /* Warning solids take dark text: amber never carries white readably. */
  ["--warning", "var(--color-warning-400)"],
  ["--warning-strong", "var(--color-warning-500)"],
  ["--warning-soft", mix("--color-warning-500", 20)],
  ["--on-warning", "var(--color-warning-950)"],
  /* A filled rating star. Its amber edge carries the contrast. */
  ["--rating", "oklch(84.42% 0.17216 84.93)"],
  ["--danger", "var(--color-danger-600)"],
  ["--danger-strong", "var(--color-danger-700)"],
  ["--danger-soft", mix("--color-danger-600", 14)],
  ["--on-danger", "#ffffff"],
  ["--info", "var(--color-info-600)"],
  ["--info-strong", "var(--color-info-700)"],
  ["--info-soft", mix("--color-info-600", 14)],
  ["--on-info", "#ffffff"],
  ["--success-bg", "var(--color-success-50)"],
  ["--success-border", "var(--color-success-300)"],
  ["--success-text", "var(--color-success-700)"],
  ["--warning-bg", "var(--color-warning-50)"],
  ["--warning-border", "var(--color-warning-300)"],
  ["--warning-text", "var(--color-warning-800)"],
  ["--danger-bg", "var(--color-danger-50)"],
  ["--danger-border", "var(--color-danger-300)"],
  ["--danger-text", "var(--color-danger-700)"],
  ["--info-bg", "var(--color-info-50)"],
  ["--info-border", "var(--color-info-300)"],
  ["--info-text", "var(--color-info-700)"],
];

const STATUS_DARK: Declarations = [
  ["--success", "var(--color-success-400)"],
  ["--success-strong", "var(--color-success-300)"],
  ["--success-soft", mix("--color-success-400", 16)],
  ["--on-success", "var(--color-success-950)"],
  ["--warning", "var(--color-warning-300)"],
  ["--warning-strong", "var(--color-warning-200)"],
  ["--warning-soft", mix("--color-warning-400", 16)],
  ["--on-warning", "var(--color-warning-950)"],
  ["--danger", "var(--color-danger-400)"],
  ["--danger-strong", "var(--color-danger-300)"],
  ["--danger-soft", mix("--color-danger-400", 16)],
  ["--on-danger", "oklch(20.04% 0.05683 25.48)"],
  ["--info", "var(--color-info-400)"],
  ["--info-strong", "var(--color-info-300)"],
  ["--info-soft", mix("--color-info-400", 16)],
  ["--on-info", "var(--color-info-950)"],
  ["--success-bg", "rgba(39, 121, 70, 0.15)"],
  ["--success-border", "var(--color-success-800)"],
  ["--success-text", "var(--color-success-300)"],
  ["--warning-bg", "rgba(176, 109, 23, 0.15)"],
  ["--warning-border", "var(--color-warning-800)"],
  ["--warning-text", "var(--color-warning-300)"],
  ["--danger-bg", "rgba(179, 38, 30, 0.15)"],
  ["--danger-border", "var(--color-danger-800)"],
  ["--danger-text", "var(--color-danger-300)"],
  ["--info-bg", "rgba(37, 107, 156, 0.15)"],
  ["--info-border", "var(--color-info-800)"],
  ["--info-text", "var(--color-info-300)"],
];

const STATUS_CONTRAST_LIGHT: Declarations = [
  ["--danger", "var(--color-danger-700)"],
  ["--danger-text", "var(--color-danger-950)"],
  ["--info", "var(--color-info-700)"],
  ["--info-text", "var(--color-info-950)"],
  ["--success", "var(--color-success-700)"],
  ["--success-text", "var(--color-success-950)"],
  ["--warning-strong", "var(--color-warning-400)"],
  ["--warning-text", "var(--color-warning-950)"],
];

const STATUS_CONTRAST_DARK: Declarations = [
  ["--danger", "var(--color-danger-300)"],
  ["--danger-text", "var(--color-danger-200)"],
  ["--info", "var(--color-info-300)"],
  ["--info-text", "var(--color-info-200)"],
  ["--success", "var(--color-success-300)"],
  ["--success-text", "var(--color-success-200)"],
  ["--warning-strong", "var(--color-warning-200)"],
  ["--warning-text", "var(--color-warning-100)"],
];

const SOFT_HOVERS: Declarations = [
  ["--accent-soft-hover", mix("--accent", 22)],
  ["--secondary-soft-hover", mix("--secondary", 22)],
  ["--neutral-soft-hover", mix("--neutral", 22)],
  ["--success-soft-hover", mix("--success", 22)],
  ["--warning-soft-hover", mix("--warning", 30)],
  ["--danger-soft-hover", mix("--danger", 22)],
  ["--info-soft-hover", mix("--info", 22)],
];

/* ---- Measuring a custom hex: the rules every preset was recorded with ---- */

interface Mode {
  dark: boolean;
  /* The minimum ratio for text, and for controls and focus rings. */
  text: number;
  ui: number;
  bg: Rgb;
}

const WHITE: Rgb = [255, 255, 255];
const isDark = (mode: ModeName) => mode === "dark" || mode === "contrastDark";
const isContrast = (mode: ModeName) => mode.startsWith("contrast");
/** The mode high contrast builds on, whose tints it keeps. */
const normalOf = (mode: ModeName): ModeName =>
  isDark(mode) ? "dark" : "light";
const index = (step: Step) => STEPS.indexOf(step);
const stepAt = (i: number): Step => STEPS[i] ?? 950;

/* Step indices walked away from the page: darker in light mode, lighter in dark. */
const walk = (from: number, mode: Mode) => {
  const out: number[] = [];
  for (let i = from; i >= 0 && i < STEPS.length; i += mode.dark ? -1 : 1)
    out.push(i);
  return out;
};

interface Page {
  light: Rgb;
  dark: Rgb;
}
const modeFor = (name: ModeName, page: Page): Mode => ({
  dark: isDark(name),
  bg: isDark(name) ? page.dark : page.light,
  text: isContrast(name) ? 7 : 4.5,
  ui: isContrast(name) ? 4.5 : 3,
});
const softPercent = (mode: ModeName) => (isDark(mode) ? 16 : 14);

/**
 * The steps one tone's roles take: a fill its label reads on (and the step
 * beyond, for hover) that also shows against the page, then the first text
 * step that reads on the page and on the tone's own tints.
 */
function tone(
  ramp: Rgb[],
  on: Rgb,
  mode: Mode,
  from: number,
  soft: Rgb | null,
): ToneSteps & { softHover: Rgb } {
  const at = (i: number) => ramp[i] ?? on;
  const next = mode.dark ? -1 : 1;
  const fill = pick(
    walk(from, mode).filter((i) => ramp[i + next] !== undefined),
    (i) =>
      contrast(on, at(i)) >= mode.text &&
      contrast(on, at(i + next)) >= mode.text &&
      contrast(at(i), mode.bg) >= mode.ui,
  );
  const softHover = over(at(fill), 0.22, mode.bg);
  const surfaces = [mode.bg, soft ?? mode.bg, softHover];
  const reads = (i: number) => contrast(at(i), mode.bg) >= mode.text;
  const text = pick(
    walk(mode.dark ? Math.min(3, fill) : Math.max(7, fill), mode),
    (i) => surfaces.every((s) => contrast(at(i), s) >= mode.text),
  );
  const strong = fill + next;
  /* A link moved off the fill rests and hovers on the same step, as the high contrast blocks do. */
  const link = pick(walk(fill, mode), reads);
  return {
    fill: stepAt(fill),
    strong: stepAt(strong),
    text: stepAt(text),
    link: stepAt(link),
    linkHover: stepAt(pick(walk(link === fill ? strong : link, mode), reads)),
    softHover,
  };
}

/* A tone's resting tint over the page; high contrast keeps the normal mode's. */
const softOf = (ramp: Rgb[], steps: ToneSteps, mode: ModeName, page: Page) =>
  over(
    ramp[index(steps.fill)] ?? WHITE,
    softPercent(mode) / 100,
    modeFor(mode, page).bg,
  );

/** The dark page (a shade below base-950, so bg-subtle still reads apart) and the raised surface. */
export function darkSurfaces(base: Ramp): {
  darkBg: string;
  darkRaised: string;
} {
  const [L, C, H] = rgbToOklch(toRgb(base[10] ?? "#000000"));
  return {
    darkBg: fitOklch(L * 0.8, C, H),
    darkRaised: formatOklch(
      ...rgbToOklch(
        over(
          toRgb(base[9] ?? "#000000"),
          0.5,
          toRgb(base[10] ?? "#000000"),
        ).map(Math.round) as Rgb,
      ),
    ),
  };
}

const pageOf = (base: Ramp, darkBg: string): Page => ({
  light: toRgb(base[1] ?? "#ffffff"),
  dark: toRgb(darkBg),
});

/** A primary or secondary ramp's steps on a base's pages. Labels are white in light and the ramp's 950 in dark. */
export function measureTone(
  ramp: Ramp,
  base: Ramp,
  darkBg: string,
): Modes<ToneSteps> {
  const page = pageOf(base, darkBg);
  const rgb = ramp.map(toRgb);
  const on = (mode: ModeName) => (isDark(mode) ? (rgb[10] ?? WHITE) : WHITE);
  const strip = ({ softHover: _, ...steps }: ToneSteps & { softHover: Rgb }) =>
    steps;
  const light = strip(tone(rgb, on("light"), modeFor("light", page), 6, null));
  const dark = strip(tone(rgb, on("dark"), modeFor("dark", page), 4, null));
  const contrastFrom = (mode: ModeName, normal: ToneSteps) =>
    strip(
      tone(
        rgb,
        on(mode),
        modeFor(mode, page),
        index(normal.fill),
        softOf(rgb, normal, normalOf(mode), page),
      ),
    );
  return {
    light,
    dark,
    contrastLight: contrastFrom("contrastLight", light),
    contrastDark: contrastFrom("contrastDark", dark),
  };
}

/** The base ramp's steps, reading on its pages and on every given tone's tints. */
export function measureBase(
  base: Ramp,
  darkBg: string,
  darkRaised: string,
  tones: { ramp: Ramp; steps: Modes<ToneSteps> }[],
): Modes<BaseSteps> {
  const page = pageOf(base, darkBg);
  const rgb = base.map(toRgb);
  const at = (i: number) => rgb[i] ?? WHITE;
  const result: Partial<Modes<BaseSteps>> = {};
  for (const name of MODES) {
    const mode = modeFor(name, page);
    const dark = mode.dark;
    const bg = mode.bg;
    const alpha = softPercent(name) / 100;
    const neutralSoft = over(at(dark ? 4 : 6), alpha, bg);
    /* As --field writes it: the base at 8% in dark, 7% in light, over the page. */
    const field = over(at(dark ? 4 : 6), dark ? 0.08 : 0.07, bg);
    const normal = result[normalOf(name)];
    const neutral = tone(
      rgb,
      dark ? at(10) : WHITE,
      mode,
      normal ? index(normal.neutral) : dark ? 3 : 7,
      neutralSoft,
    );
    const pages = [
      bg,
      at(dark ? 10 : 0),
      at(dark ? 9 : 2),
      dark ? toRgb(darkRaised) : at(0),
      over(at(dark ? 9 : 0), dark ? 0.35 : 0.18, bg),
      over(at(dark ? 10 : 0), dark ? 0.3 : 0.14, bg),
    ];
    const tints = [
      neutralSoft,
      neutral.softHover,
      ...tones.flatMap(({ ramp, steps }) => {
        const toneRgb = ramp.map(toRgb);
        return [
          softOf(toneRgb, steps[normalOf(name)], normalOf(name), page),
          over(toneRgb[index(steps[name].fill)] ?? WHITE, 0.22, bg),
        ];
      }),
    ];
    const readsOn = (surfaces: Rgb[], min: number) => (i: number) =>
      surfaces.every((s) => contrast(at(i), s) >= min);
    result[name] = {
      text: stepAt(
        pick(
          walk(dark ? 2 : 8, mode),
          readsOn([...pages, ...tints], mode.text),
        ),
      ),
      muted: stepAt(
        pick(
          walk(dark ? 4 : 7, mode),
          readsOn([...pages, neutralSoft, neutral.softHover, field], mode.text),
        ),
      ),
      subtle: stepAt(
        pick(walk(dark ? 4 : 6, mode), readsOn([bg, field], mode.text)),
      ),
      borderStrong: stepAt(pick(walk(5, mode), readsOn([bg, field], mode.ui))),
      neutral: neutral.fill,
      neutralStrong: neutral.strong,
    };
  }
  return result as Modes<BaseSteps>;
}

/* ---- Writing the CSS ---- */

type RampName = "primary" | "secondary" | "base";

const ref = (ramp: RampName, step: Step) => `var(--color-${ramp}-${step})`;
const rgba = (color: string | undefined, alpha: number) =>
  `rgba(${toRgb(color ?? "#000000").join(", ")}, ${alpha})`;

interface Resolved {
  primary: Ramp;
  secondary: Ramp;
  base: Ramp;
  primarySteps: Modes<ToneSteps>;
  secondarySteps: Modes<ToneSteps>;
  baseSteps: Modes<BaseSteps>;
  darkBg: string;
  darkRaised: string;
}

/** Every color role for one mode, by name. */
function roleValues(c: Resolved, mode: ModeName): Record<string, string> {
  const dark = isDark(mode);
  const contrasting = isContrast(mode);
  const percent = softPercent(mode);
  const b = c.baseSteps[mode];
  const toneRoles = (
    name: "accent" | "secondary",
    ramp: RampName,
    all: Modes<ToneSteps>,
  ) => {
    const t = all[mode];
    return {
      [`--${name}`]: ref(ramp, t.fill),
      [`--${name}-strong`]: ref(ramp, t.strong),
      [`--${name}-text`]: ref(ramp, t.text),
      [`--${name}-soft`]: mix(
        `--color-${ramp}-${all[normalOf(mode)].fill}`,
        percent,
      ),
      [`--on-${name}`]: dark ? `var(--color-${ramp}-950)` : "#ffffff",
      link: t.link === t.fill ? `var(--${name})` : ref(ramp, t.link),
      hover:
        t.linkHover === t.strong
          ? `var(--${name}-strong)`
          : ref(ramp, t.linkHover),
    };
  };
  const {
    link: accentLink,
    hover: accentHover,
    ...accent
  } = toneRoles("accent", "primary", c.primarySteps);
  const {
    link: _link,
    hover: _hover,
    ...secondary
  } = toneRoles("secondary", "secondary", c.secondarySteps);
  const glassAlpha = contrasting ? (dark ? 0.28 : 0.12) : dark ? 0.3 : 0.14;
  return {
    "--bg": dark ? c.darkBg : ref("base", 100),
    "--bg-subtle": ref("base", dark ? 950 : 50),
    "--bg-inset": ref("base", dark ? 900 : 200),
    "--surface": dark ? c.darkRaised : ref("base", 50),
    "--surface-raised": dark ? c.darkRaised : ref("base", 50),
    "--field": mix(`--color-base-${dark ? 400 : 600}`, dark ? 8 : 7),
    "--overlay": dark ? "rgba(0, 0, 0, 0.6)" : rgba(c.base[10], 0.5),
    "--glass-bg": rgba(c.base[dark ? 10 : 0], glassAlpha),
    "--glass-border": dark
      ? mix("--color-base-400", 20)
      : rgba(c.base[0], 0.45),
    "--card-bg": "var(--surface)",
    "--card-border": mix(`--color-base-${dark ? 400 : 600}`, 18),
    "--text": ref("base", b.text),
    "--heading": ref("base", dark ? 50 : 950),
    "--muted": ref("base", b.muted),
    "--subtle": ref("base", b.subtle),
    "--disabled": ref("base", dark ? 700 : 400),
    "--link": accentLink,
    "--link-hover": accentHover,
    "--nav-item": "var(--muted)",
    "--nav-item-hover": "var(--text)",
    "--nav-item-current": accentHover,
    "--media-scrim": "rgba(0, 0, 0, 0.5)",
    "--on-media": "#ffffff",
    "--border": ref("base", dark ? 800 : 300),
    "--border-strong": ref("base", b.borderStrong),
    "--border-focus": ref("primary", c.primarySteps[mode].fill),
    ...accent,
    ...secondary,
    "--neutral": ref("base", b.neutral),
    "--neutral-strong": ref("base", b.neutralStrong),
    "--neutral-soft": mix(`--color-base-${dark ? 400 : 600}`, percent),
    "--on-neutral": dark ? "var(--color-base-950)" : "#ffffff",
  };
}

/* The roles high contrast restates, in both its blocks: the light block would
   otherwise win in dark mode, as it comes later in the file. */
const CONTRAST_ROLES = [
  "--accent",
  "--accent-strong",
  "--accent-text",
  "--border-focus",
  "--border-strong",
  "--glass-bg",
  "--link",
  "--link-hover",
  "--muted",
  "--nav-item",
  "--nav-item-current",
  "--nav-item-hover",
  "--neutral",
  "--neutral-strong",
  "--on-accent",
  "--on-secondary",
  "--on-neutral",
  "--secondary",
  "--secondary-strong",
  "--secondary-text",
  "--subtle",
  "--text",
];

function block(selector: string, lines: string[], indent = ""): string {
  const inner = lines.map((line) => `${indent}  ${line}`).join("\n");
  return `${indent}${selector} {\n${inner}\n${indent}}`;
}
const declare = (declarations: Declarations) =>
  declarations.map(([name, value]) => `${name}: ${value};`);

function hue(choice: ColorChoice, base: Ramp, darkBg: string) {
  if ("hex" in choice) {
    const ramp = rampFromHex(choice.hex, HUE_LADDER);
    return { ramp, steps: measureTone(ramp, base, darkBg) };
  }
  const preset = HUE_PRESETS[choice.preset];
  if (!preset) throw new Error(`"${choice.preset}" isn't a color option.`);
  const { ramp, ...steps } = preset;
  return { ramp, steps };
}

function gray(choice: ColorChoice) {
  if ("hex" in choice) {
    const ramp = rampFromHex(choice.hex, GRAY_LADDER);
    return { ramp, ...darkSurfaces(ramp), preset: null };
  }
  const preset = GRAY_PRESETS[choice.preset];
  if (!preset) throw new Error(`"${choice.preset}" isn't a base color option.`);
  return {
    ramp: preset.ramp,
    darkBg: preset.darkBg,
    darkRaised: preset.darkRaised,
    preset,
  };
}

/** The 11-step ramp for a choice; gray picks the ladder a custom hex follows. */
export function colorRamp(choice: ColorChoice, isGray = false): Ramp {
  return isGray ? gray(choice).ramp : hue(choice, [], "#000000").ramp;
}

/** The theme's Colors section: ramps, then the color roles for light, dark and high contrast. */
export function generateColors(input: ColorInput): string {
  const base = gray(input.base);
  const primary = hue(input.primary, base.ramp, base.darkBg);
  const secondary = input.secondary
    ? hue(input.secondary, base.ramp, base.darkBg)
    : {
        ramp: base.ramp,
        steps:
          base.preset?.tone ?? measureTone(base.ramp, base.ramp, base.darkBg),
      };
  const resolved: Resolved = {
    primary: primary.ramp,
    secondary: secondary.ramp,
    base: base.ramp,
    primarySteps: primary.steps,
    secondarySteps: secondary.steps,
    baseSteps:
      base.preset?.base ??
      measureBase(base.ramp, base.darkBg, base.darkRaised, [
        primary,
        secondary,
      ]),
    darkBg: base.darkBg,
    darkRaised: base.darkRaised,
  };

  const ramps: Declarations = [
    ...(["primary", "secondary", "base"] as const).flatMap((name) =>
      resolved[name].map((color, i): [string, string] => [
        `--color-${name}-${STEPS[i]}`,
        color,
      ]),
    ),
    ...Object.entries(STATUS_RAMPS).flatMap(([name, ramp]) =>
      ramp.map((color, i): [string, string] => [
        `--color-${name}-${STEPS[i]}`,
        color,
      ]),
    ),
    ...TINTS.map((color, i): [string, string] => [
      `--color-tint-${i + 1}`,
      color,
    ]),
  ];

  const all = (mode: ModeName): Declarations =>
    Object.entries(roleValues(resolved, mode));
  const contrastOnly = (mode: ModeName, status: Declarations) => {
    const values = roleValues(resolved, mode);
    return declare(
      [
        ...CONTRAST_ROLES.map((name): [string, string] => [
          name,
          values[name] ?? "",
        ]),
        ...status,
      ].sort(([x], [y]) => x.localeCompare(y)),
    );
  };

  const lightBody = [
    "color-scheme: light;",
    ...declare(all("light")),
    ...declare(STATUS_LIGHT),
    ...declare(SOFT_HOVERS),
    "--shadow-hue: 0, 0, 0;",
    `--gradient-ambient: linear-gradient(135deg, ${rgba(resolved.primary[6], 0.35)} 0%, ${rgba(resolved.primary[0], 0.2)} 50%, ${rgba(resolved.primary[6], 0.3)} 100%);`,
  ];
  const darkBody = [
    "color-scheme: dark;",
    ...declare(all("dark")),
    ...declare(STATUS_DARK),
    "--shadow-hue: 0, 0, 0;",
  ];
  const contrastLightBody = contrastOnly(
    "contrastLight",
    STATUS_CONTRAST_LIGHT,
  );
  const contrastDarkBody = contrastOnly("contrastDark", STATUS_CONTRAST_DARK);
  const systemDark = ':root:not([data-mode="light"])';

  return (
    [
      block("@theme", declare(ramps)),
      block(":root", lightBody),
      block('[data-mode="dark"]', darkBody),
      `@media (prefers-color-scheme: dark) {\n${block(systemDark, darkBody, "  ")}\n}`,
      `@media (prefers-contrast: more) {\n${block(":root", contrastLightBody, "  ")}\n${block('[data-mode="dark"]', contrastDarkBody, "  ")}\n}`,
      `@media (prefers-contrast: more) and (prefers-color-scheme: dark) {\n${block(systemDark, contrastDarkBody, "  ")}\n}`,
    ].join("\n\n") + "\n"
  );
}
