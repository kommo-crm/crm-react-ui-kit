import React from 'react';

import { usePickerColor } from '../../ColorPicker.context';
import { useColorDrag } from '../../useColorDrag';

import s from '../../ColorPicker.styles';

export const Range = () => {
  const { hsv, begin, select } = usePickerColor('ColorPicker.Controls');
  const drag = useColorDrag(begin, (x, y) =>
    select({ ...hsv, saturation: x, brightness: 1 - y })
  );

  return (
    <div
      {...drag}
      className={s.range}
      style={{ backgroundColor: `hsl(${hsv.hue}, 100%, 50%)` }}
    >
      <span
        aria-hidden="true"
        className={s.dot}
        style={{
          left: `${100 * hsv.saturation}%`,
          top: `${100 * (1 - hsv.brightness)}%`,
        }}
      />
    </div>
  );
};
