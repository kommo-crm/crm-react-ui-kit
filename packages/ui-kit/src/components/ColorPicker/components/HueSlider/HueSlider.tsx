import React, { forwardRef } from 'react';
import cx from 'classnames';

import { usePickerColor } from '../../ColorPicker.context';
import type { ColorPickerHueSliderProps } from '../../ColorPicker.props';
import { useColorDrag } from '../../useColorDrag';

import s from '../../ColorPicker.styles';

export const HueSlider = forwardRef<HTMLDivElement, ColorPickerHueSliderProps>(
  ({ className, ...rest }, ref) => {
    const { hsv, begin, select } = usePickerColor('ColorPicker.HueSlider');
    const drag = useColorDrag(rest, begin, (_x, y) =>
      select({ ...hsv, hue: (1 - y) * 360 })
    );

    return (
      <div {...rest} {...drag} ref={ref} className={cx(s.hue, className)}>
        <span aria-hidden="true" className={s.track} />
        <span
          aria-hidden="true"
          className={s.marker}
          style={{ top: `${100 * (1 - hsv.hue / 360)}%` }}
        />
      </div>
    );
  }
);
HueSlider.displayName = 'ColorPicker.HueSlider';
