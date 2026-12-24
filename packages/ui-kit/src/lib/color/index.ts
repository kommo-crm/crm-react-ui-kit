/**
 * Red, green and blue from 0 to 255, alpha from 0 to 1.
 */
export type RgbaColor = [number, number, number, number];

const HEX_PATTERN = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;

const NUMBER = '(\\d*\\.?\\d+(?:e[+-]?\\d+)?)';

/**
 * Alpha is a number or a percentage after a slash.
 */
const SLASH_ALPHA = `(?:\\s*/\\s*${NUMBER}(%)?)?`;

/**
 * The comma syntax: `rgb(r, g, b)` and `rgba(r, g, b, a)`.
 */
const RGB_COMMA_PATTERN = new RegExp(
  `^rgba?\\(\\s*${NUMBER}\\s*,\\s*${NUMBER}\\s*,\\s*${NUMBER}(?:\\s*,\\s*${NUMBER}(%)?)?\\s*\\)$`,
  'i'
);

/**
 * The space syntax: `rgb(r g b)` and `rgb(r g b / a)`.
 */
const RGB_SPACE_PATTERN = new RegExp(
  `^rgba?\\(\\s*${NUMBER}\\s+${NUMBER}\\s+${NUMBER}${SLASH_ALPHA}\\s*\\)$`,
  'i'
);

/**
 * The form a browser returns for `color-mix()` and other colors of the `srgb`
 * space, channels from 0 to 1.
 */
const SRGB_PATTERN = new RegExp(
  `^color\\(srgb\\s+${NUMBER}\\s+${NUMBER}\\s+${NUMBER}${SLASH_ALPHA}\\s*\\)$`,
  'i'
);

/**
 * Returns alpha from 0 to 1: a browser clamps a greater value.
 */
const parseAlpha = (value: string | undefined, percent: string | undefined) => {
  if (value === undefined) {
    return 1;
  }

  return Math.min(percent ? Number(value) / 100 : Number(value), 1);
};

/**
 * Returns a channel from 0 to 255: a browser clamps a greater value.
 */
const parseChannel = (value: string, scale = 1) =>
  Math.min(Number(value) * scale, 255);

const parseHex = (hex: string): RgbaColor => {
  const digits =
    hex.length <= 4 ? hex.replace(/./g, (digit) => digit + digit) : hex;
  const [r, g, b, a = 255] = digits
    .match(/../g)!
    .map((pair) => parseInt(pair, 16));

  return [r, g, b, a / 255];
};

/**
 * Returns the channels of a hex, `rgb()` or `color(srgb …)` color, `null` for
 * any other value.
 */
export const parseColor = (value: string): RgbaColor | null => {
  const color = value.trim();
  const hex = color.match(HEX_PATTERN);

  if (hex) {
    return parseHex(hex[1]);
  }

  const rgb = color.match(RGB_COMMA_PATTERN) ?? color.match(RGB_SPACE_PATTERN);

  if (rgb) {
    return [
      parseChannel(rgb[1]),
      parseChannel(rgb[2]),
      parseChannel(rgb[3]),
      parseAlpha(rgb[4], rgb[5]),
    ];
  }

  const srgb = color.match(SRGB_PATTERN);

  if (srgb) {
    return [
      parseChannel(srgb[1], 255),
      parseChannel(srgb[2], 255),
      parseChannel(srgb[3], 255),
      parseAlpha(srgb[4], srgb[5]),
    ];
  }

  return null;
};

/**
 * Checks that a color is dark by its brightness, the rule of `isDarkColor` in
 * the CRM: the weights 299, 587 and 114 of the red, green and blue channels
 * and the limit 0.5.
 */
export const isDarkColor = ([r, g, b]: RgbaColor) =>
  (r * 299 + g * 587 + b * 114) / 255000 < 0.5;
