import type React from 'react';
import { useContext, useId, useLayoutEffect, useRef } from 'react';

import { useSelectContext } from '@ui-kit/components/Select/Select.context';
import { ItemSlotContext } from '@ui-kit/components/Select/components/Item/Item.context';

import { isTouchableDevice } from '@ui-kit/lib/utils';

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
 * Checks that no element holds the focus: a removed element leaves it on the
 * body.
 */
const isFocusLost = () =>
  document.activeElement === null || document.activeElement === document.body;

/**
 * Focuses the search field that controls the list, otherwise the list, as
 * the Select panel does on opening: on a touch device the list takes the
 * focus, since the on-screen keyboard would cover it. Relies on the
 * `aria-controls` of the Select search field: without it the list takes
 * the focus.
 */
const moveFocusToList = (list: HTMLElement) => {
  const root = list.getRootNode() as Document | ShadowRoot;
  const field = isTouchableDevice()
    ? null
    : root.querySelector<HTMLElement>(`[aria-controls="${list.id}"]`);

  (field ?? list).focus({ preventScroll: true });
};

/**
 * Returns the ref, the id, the highlight and the handlers of a row of the options:
 * a click toggles the row, except a click on a field inside it.
 */
export const useOptionRow = (options: UseOptionRowOptions) => {
  const { displayName, onToggle, onClick, onMouseDown, onKeyDown } = options;

  const { hoveredIndex, onHoveredIndexChange } = useSelectContext(displayName);

  /**
   * Relies on the private slot of a Select option: the options part gives each
   * row its index and id. If Select stops providing it, the row loses the
   * highlight and the screen reader no longer hears it as active.
   */
  const slot = useContext(ItemSlotContext);
  const rowId = useId();
  const rowRef = useRef<El>(null);

  /**
   * A row that leaves the list with the focus in its field passes the focus
   * to the search field or to the list: on the body the keys of the list
   * and Escape stop working.
   */
  useLayoutEffect(() => {
    const row = rowRef.current;

    return () => {
      const list = row?.closest<HTMLElement>('[role="listbox"]');

      if (!row || !list || !row.contains(document.activeElement)) {
        return;
      }

      /**
       * Checks after the commit: StrictMode runs the cleanup on a row that
       * stays, a list that closes as a whole returns the focus itself, and a
       * new row may take the focus on mount.
       */
      void Promise.resolve().then(() => {
        if (!row.isConnected && list.isConnected && isFocusLost()) {
          moveFocusToList(list);
        }
      });
    };
  }, []);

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
    rowRef,
    id: slot?.id ?? rowId,
    isHovered: slot !== null && slot.index === hoveredIndex,
    handleClick,
    handleMouseDown,
    handleKeyDown,
  };
};
