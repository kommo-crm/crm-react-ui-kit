import React from 'react';

import { usePickerColor } from '../../ColorPicker.context';
import { useColorDrag } from '../../useColorDrag';

import s from '../../ColorPicker.styles';

export const HueSlider = () => {
  const { hsv, begin, select } = usePickerColor('ColorPicker.Controls');
  const drag = useColorDrag(begin, (_x, y) =>
    select({ ...hsv, hue: (1 - y) * 360 })
  );

  return (
    <div {...drag} className={s.hue}>
      <span aria-hidden="true" className={s.track} />
      <span
        aria-hidden="true"
        className={s.marker}
        style={{ top: `${100 * (1 - hsv.hue / 360)}%` }}
      />
    </div>
  );
};
