import React, { forwardRef, useContext, useId, useMemo } from 'react';
import cx from 'classnames';

import { useSelectContext } from '@ui-kit/components/Select/Select.context';
import { ItemSlotContext } from '@ui-kit/components/Select/components/Item/Item.context';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { isNestedControl } from '../../utils/isNestedControl';
import { keepNestedControlKeys } from '../../utils/keepNestedControlKeys';

import { RowCheckboxContext, type RowCheckboxState } from '../Checkbox';

import { type ItemProps } from './Item.props';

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
  const { hoveredIndex, onHoveredIndexChange } = useSelectContext(DISPLAY_NAME);

  const slot = useContext(ItemSlotContext);
  const rowId = useId();

  const isSelected = selectedValues.has(item.value);

  const checkboxState = useMemo<RowCheckboxState>(
    () => ({ isChecked: isSelected, isIndeterminate: false }),
    [isSelected]
  );

  const handleClick = (event: React.MouseEvent<El>) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      isNestedControl(event.target, event.currentTarget)
    ) {
      return;
    }

    event.preventDefault();

    if (slot) {
      onHoveredIndexChange(slot.index);
    }

    onToggleItem(item);
  };

  /**
   * The focus stays in the search field or in the list, unless a field
   * of the row takes it.
   */
  const handleMouseDown = (event: React.MouseEvent<El>) => {
    onMouseDown?.(event);

    if (!isNestedControl(event.target, event.currentTarget)) {
      event.preventDefault();
    }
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
        s.item,
        { [s.hovered]: slot !== null && slot.index === hoveredIndex },
        className
      )}
      id={slot?.id ?? rowId}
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
