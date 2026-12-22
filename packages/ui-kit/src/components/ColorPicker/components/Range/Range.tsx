import React, { forwardRef } from 'react';
import cx from 'classnames';

import { usePickerColor } from '../../ColorPicker.context';
import type { ColorPickerRangeProps } from '../../ColorPicker.props';
import { useColorDrag } from '../../useColorDrag';

import s from '../../ColorPicker.styles';

export const Range = forwardRef<HTMLDivElement, ColorPickerRangeProps>(
  ({ className, style, ...rest }, ref) => {
    const { hsv, begin, select } = usePickerColor('ColorPicker.Range');
    const drag = useColorDrag(rest, begin, (x, y) =>
      select({ ...hsv, saturation: x, brightness: 1 - y })
    );

    return (
      <div
        {...rest}
        {...drag}
        ref={ref}
        className={cx(s.range, className)}
        style={{ backgroundColor: `hsl(${hsv.hue} 100% 50%)`, ...style }}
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
  }
);
Range.displayName = 'ColorPicker.Range';
