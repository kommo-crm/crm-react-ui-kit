import React, { forwardRef, useMemo } from 'react';
import cx from 'classnames';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { RowCheckboxContext, type RowCheckboxState } from '../Checkbox';

import { type ItemProps } from './Item.props';
import { useOptionRow } from './useOptionRow';

import s from './CheckboxesDropdownItem.module.css';

type El = HTMLLIElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Item';

export const Item = forwardRef<El, ItemProps>((props, ref) => {
  const {
    item,
    children,
    className,
    onClick,
    onMouseDown,
    onKeyDown,
    ...rest
  } = props;

  const { selectedValues, onToggleItem } =
    useCheckboxesDropdownContext(DISPLAY_NAME);

  const isSelected = selectedValues.has(item.value);

  const checkboxState = useMemo<RowCheckboxState>(
    () => ({ isChecked: isSelected, isIndeterminate: false }),
    [isSelected]
  );

  const { rowRef, id, isHovered, handleClick, handleMouseDown, handleKeyDown } =
    useOptionRow({
      displayName: DISPLAY_NAME,
      onToggle: () => onToggleItem(item),
      onClick,
      onMouseDown,
      onKeyDown,
    });

  const refs = useMemo(() => mergeRefs(rowRef, ref), [rowRef, ref]);

  return (
    <li
      {...rest}
      ref={refs}
      className={cx(s.item, { [s.hovered]: isHovered }, className)}
      id={id}
      role="option"
      aria-selected={isSelected}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
    >
      <RowCheckboxContext.Provider value={checkboxState}>
        {children}
      </RowCheckboxContext.Provider>
    </li>
  );
});

Item.displayName = DISPLAY_NAME;
