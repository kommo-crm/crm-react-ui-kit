import React, { forwardRef, useMemo } from 'react';
import cx from 'classnames';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type CheckboxesDropdownSelection } from '../../CheckboxesDropdown.types';

import { RowCheckboxContext, type RowCheckboxState } from '../Checkbox';
import { useOptionRow } from '../Item/useOptionRow';

import { type SelectAllItemProps } from './SelectAllItem.props';

import itemStyles from '../Item/CheckboxesDropdownItem.module.css';

import s from './CheckboxesDropdownSelectAllItem.module.css';

type El = HTMLLIElement;

const DISPLAY_NAME = 'CheckboxesDropdown.SelectAllItem';

const getAriaChecked = (selection: CheckboxesDropdownSelection) => {
  if (selection === 'some') {
    return 'mixed';
  }

  return selection === 'all';
};

export const SelectAllItem = forwardRef<El, SelectAllItemProps>(
  (props, ref) => {
    const { children, className, onClick, onMouseDown, onKeyDown, ...rest } =
      props;

    const { selection, onToggleAll } =
      useCheckboxesDropdownContext(DISPLAY_NAME);
    const checkboxState = useMemo<RowCheckboxState>(
      () => ({
        isChecked: selection !== 'none',
        isIndeterminate: selection === 'some',
      }),
      [selection]
    );

    const {
      rowRef,
      id,
      isHovered,
      handleClick,
      handleMouseDown,
      handleKeyDown,
    } = useOptionRow({
      displayName: DISPLAY_NAME,
      onToggle: onToggleAll,
      onClick,
      onMouseDown,
      onKeyDown,
    });

    const refs = useMemo(() => mergeRefs(rowRef, ref), [rowRef, ref]);

    return (
      <li
        {...rest}
        ref={refs}
        className={cx(
          itemStyles.item,
          s.select_all,
          { [itemStyles.hovered]: isHovered },
          className
        )}
        id={id}
        role="option"
        aria-checked={getAriaChecked(selection)}
        aria-selected={false}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        onKeyDown={handleKeyDown}
      >
        <RowCheckboxContext.Provider value={checkboxState}>
          {children}
        </RowCheckboxContext.Provider>
      </li>
    );
  }
);

SelectAllItem.displayName = DISPLAY_NAME;
