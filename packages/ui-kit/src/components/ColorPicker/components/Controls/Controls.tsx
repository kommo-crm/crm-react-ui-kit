import React, { forwardRef } from 'react';
import cx from 'classnames';

import type { ColorPickerControlsProps } from '../../ColorPicker.props';

import s from '../../ColorPicker.styles';

export const Controls = forwardRef<HTMLDivElement, ColorPickerControlsProps>(
  ({ className, ...rest }, ref) => (
    <div {...rest} ref={ref} className={cx(s.controls, className)} />
  )
);
Controls.displayName = 'ColorPicker.Controls';
