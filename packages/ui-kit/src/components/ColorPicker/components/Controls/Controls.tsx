import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePickerColor } from '../../ColorPicker.context';
import type { ColorPickerControlsProps } from '../../ColorPicker.props';
import { HexInput } from '../HexInput/HexInput';
import { HueSlider } from '../HueSlider/HueSlider';
import { Range } from '../Range/Range';

import s from '../../ColorPicker.styles';

export const Controls = forwardRef<HTMLDivElement, ColorPickerControlsProps>(
  ({ theme, labels, className, ...rest }, ref) => {
    usePickerColor('ColorPicker.Controls');

    const themeClassName = useThemeClassName(theme);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx(s.controls, themeClassName, className)}
      >
        <Range />
        <HexInput label={labels.input} />
        <HueSlider />
      </div>
    );
  }
);
Controls.displayName = 'ColorPicker.Controls';
