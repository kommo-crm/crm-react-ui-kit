import React, { forwardRef } from 'react';
import cx from 'classnames';

import { getSelectItemTitle } from '@ui-kit/components/Select/Select.types';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type ValueListProps } from './ValueList.props';

import s from './CheckboxesDropdownValueList.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.ValueList';

const DEFAULT_MAX_VISIBLE_VALUES = 5;

export const ValueList = forwardRef<El, ValueListProps>((props, ref) => {
  const {
    maxVisibleValues = DEFAULT_MAX_VISIBLE_VALUES,
    getMoreLabel,
    className,
    ...rest
  } = props;

  const { value } = useCheckboxesDropdownContext(DISPLAY_NAME);

  const visibleCount = Math.max(1, Math.floor(maxVisibleValues) || 1);
  const visible = value.slice(0, visibleCount);
  const hiddenCount = value.length - visible.length;

  return (
    <span {...rest} ref={ref} className={cx(s.value_list, className)}>
      {visible.map((item, index) => (
        <span
          /**
           * Selected values may repeat, so the position keys the row.
           */
          key={index}
          className={s.row}
          title={getSelectItemTitle(item)}
        >
          {item.option}
        </span>
      ))}
      {hiddenCount > 0 && (
        <span className={s.row}>{getMoreLabel(hiddenCount)}</span>
      )}
    </span>
  );
});

ValueList.displayName = DISPLAY_NAME;
