import React, { forwardRef, useContext, useId, useMemo } from 'react';
import cx from 'classnames';

import { useSelectContext } from '@ui-kit/components/Select/Select.context';
import { ItemSlotContext } from '@ui-kit/components/Select/components/Item/Item.context';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { keepNestedControlKeys } from '../../utils/keepNestedControlKeys';

import { RowCheckboxContext, type RowCheckboxState } from '../Checkbox';

import { type SelectAllProps } from './SelectAll.props';

import itemStyles from '../Item/CheckboxesDropdownItem.module.css';

import s from './CheckboxesDropdownSelectAll.module.css';

type El = HTMLLIElement;

const DISPLAY_NAME = 'CheckboxesDropdown.SelectAll';

const getAriaChecked = (selection: string) => {
  if (selection === 'some') {
    return 'mixed';
  }

  return selection === 'all';
};

export const SelectAll = forwardRef<El, SelectAllProps>((props, ref) => {
  const { children, className, onClick, onMouseDown, onKeyDown, ...rest } =
    props;

  const { selection, onToggleAll } = useCheckboxesDropdownContext(DISPLAY_NAME);
  const { hoveredIndex, onHoveredIndexChange } = useSelectContext(DISPLAY_NAME);

  const slot = useContext(ItemSlotContext);
  const rowId = useId();

  const checkboxState = useMemo<RowCheckboxState>(
    () => ({
      isChecked: selection !== 'none',
      isIndeterminate: selection === 'some',
    }),
    [selection]
  );

  const handleClick = (event: React.MouseEvent<El>) => {
    onClick?.(event);

    if (event.defaultPrevented) {
      return;
    }

    event.preventDefault();

    if (slot) {
      onHoveredIndexChange(slot.index);
    }

    onToggleAll();
  };

  /**
   * The focus stays in the search field or in the list.
   */
  const handleMouseDown = (event: React.MouseEvent<El>) => {
    onMouseDown?.(event);
    event.preventDefault();
  };

  const handleKeyDown = (event: React.KeyboardEvent<El>) => {
    onKeyDown?.(event);
    keepNestedControlKeys(event);
  };

  return (
    <li
      {...rest}
      ref={ref}
      className={cx(
        itemStyles.item,
        s.select_all,
        {
          [itemStyles.hovered]: slot !== null && slot.index === hoveredIndex,
        },
        className
      )}
      id={slot?.id ?? rowId}
      role="option"
      aria-checked={getAriaChecked(selection)}
      aria-selected={false}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
    >
      <RowCheckboxContext.Provider value={checkboxState}>
        {children({ selection })}
      </RowCheckboxContext.Provider>
    </li>
  );
});

SelectAll.displayName = DISPLAY_NAME;
