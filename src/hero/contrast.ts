/** WCAG helpers + the rule that keeps hero text AA at every frame. */
export const INK = { r: 14, g: 31, b: 27 } // #0E1F1B
export const PAPER = { r: 243, g: 245, b: 242 } // #F3F5F2
const lin = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
export const lumOf = (c: { r: number; g: number; b: number }) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
export const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
export const hexToRgb = (h: string) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) })

const L_INK = lumOf(INK)
const L_PAPER = lumOf(PAPER)
const TARGET = 5 // a little above 4.5 for safety

export interface TextTone { fg: 'paper' | 'ink'; scrimRgb: string; scrimA: number }

/**
 * Given the background luminance behind the text, choose light or dark text and the
 * (usually zero) scrim alpha needed to guarantee contrast ≥ TARGET.
 */
export function toneFor(bgLum: number): TextTone {
  // light text on a darkening scrim
  const needW = bgLum <= 1.05 / TARGET - 0.05 ? 0 : (bgLum - (1.05 / TARGET - 0.05)) / (bgLum - L_INK)
  // dark text on a lightening scrim
  const lim = TARGET * (L_INK + 0.05) - 0.05
  const needD = bgLum >= lim ? 0 : (lim - bgLum) / (L_PAPER - bgLum)
  return needW <= needD
    ? { fg: 'paper', scrimRgb: `${INK.r},${INK.g},${INK.b}`, scrimA: +needW.toFixed(3) }
    : { fg: 'ink', scrimRgb: `${PAPER.r},${PAPER.g},${PAPER.b}`, scrimA: +needD.toFixed(3) }
}
