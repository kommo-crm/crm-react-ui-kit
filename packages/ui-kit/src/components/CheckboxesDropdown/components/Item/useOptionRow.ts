import type React from 'react';
import { useContext, useId } from 'react';

import { useSelectContext } from '@ui-kit/components/Select/Select.context';
import { ItemSlotContext } from '@ui-kit/components/Select/components/Item/Item.context';

import { isNestedControl } from '../../utils/isNestedControl';
import { keepNestedControlKeys } from '../../utils/keepNestedControlKeys';

type El = HTMLLIElement;

interface UseOptionRowOptions {
  /**
   * Display name of the part for the error outside the dropdown.
   */
  displayName: string;
  /**
   * Changes the selection on a click of the row.
   */
  onToggle: () => void;
  /**
   * Consumer handler of the click.
   */
  onClick?: React.MouseEventHandler<El>;
  /**
   * Consumer handler of the mouse down.
   */
  onMouseDown?: React.MouseEventHandler<El>;
  /**
   * Consumer handler of the key down.
   */
  onKeyDown?: React.KeyboardEventHandler<El>;
}

/**
 * Returns the id, the highlight and the handlers of a row of the options:
 * a click toggles the row, except a click on a field inside it.
 */
export const useOptionRow = (options: UseOptionRowOptions) => {
  const { displayName, onToggle, onClick, onMouseDown, onKeyDown } = options;

  const { hoveredIndex, onHoveredIndexChange } = useSelectContext(displayName);

  const slot = useContext(ItemSlotContext);
  const rowId = useId();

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

    onToggle();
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

  return {
    id: slot?.id ?? rowId,
    isHovered: slot !== null && slot.index === hoveredIndex,
    handleClick,
    handleMouseDown,
    handleKeyDown,
  };
};
