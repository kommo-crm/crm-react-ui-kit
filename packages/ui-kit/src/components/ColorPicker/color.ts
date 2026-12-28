export interface HsvColor {
  /**
   * Hue in degrees, including both red endpoints.
   */
  hue: number;
  /**
   * Saturation as a fraction of one.
   */
  saturation: number;
  /**
   * Brightness as a fraction of one.
   */
  brightness: number;
}

export const normalizeHex = (value: string, fallback = '#ffffff') =>
  /^#[\da-f]{6}$/i.test(value) ? value.toLowerCase() : fallback;

export const fromHex = (hex: string, previous?: HsvColor): HsvColor => {
  const channel = (start: number) =>
    parseInt(hex.slice(start, start + 2), 16) / 255;
  const red = channel(1);
  const green = channel(3);
  const blue = channel(5);
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  let hue = previous?.hue ?? 0;

  if (delta > 0) {
    let sector;

    if (max === red) {
      sector = (green - blue) / delta;
    } else if (max === green) {
      sector = 2 + (blue - red) / delta;
    } else {
      sector = 4 + (red - green) / delta;
    }

    hue = (((sector * 60) % 360) + 360) % 360;
  }

  return {
    hue,
    saturation: max ? delta / max : (previous?.saturation ?? 0),
    brightness: max,
  };
};

export const toHex = ({ hue, saturation, brightness }: HsvColor): string => {
  const channel = (offset: number) => {
    const k = (offset + hue / 60) % 6;
    const intensity =
      brightness * (1 - saturation * Math.max(0, Math.min(k, 4 - k, 1)));

    return Math.round(intensity * 255)
      .toString(16)
      .padStart(2, '0');
  };

  return `#${channel(5)}${channel(3)}${channel(1)}`;
};
