import React, {
  forwardRef,
  type KeyboardEvent,
  type MutableRefObject,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import cx from 'classnames';

import { useKeyboardListNavigation } from '@kommo-crm/react-hooks';

import { DropdownListViewport } from '@ui-kit/components/DropdownList';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';

import { OPTIONS_DISPLAY_NAME } from '../../Select.parts';

import { SelectItem } from '../../Select.types';

import { useSelectListContext } from '../Content/Content.context';

import { OptionListProps } from './OptionList.props';

import s from '../List/List.module.css';

type L = HTMLUListElement;

export const OptionList = forwardRef<L, OptionListProps>((props, ref) => {
  const { children, className, onKeyDown, ...rest } = props;

  const {
    isOpened,
    onOpen,
    onHoveredIndexChange,
    onChange = noop,
    hoveredIndex,
    value,
  } = useSelectContext(OPTIONS_DISPLAY_NAME);

  const { listRef, registerNavigation } =
    useSelectListContext(OPTIONS_DISPLAY_NAME);

  const { items, itemsMap } = useMemo(() => {
    const map: Record<string, number> = {};

    const itemsChildren = React.Children.toArray(children).map(
      (child, index) => {
        if (React.isValidElement(child)) {
          map[child.props.item.value] = index;

          return { ...child.props.item };
        }

        return {};
      }
    ) as SelectItem[];

    return { items: itemsChildren, itemsMap: map };
  }, [children]);

  const viewportRef = useRef<HTMLDivElement>(null);

  const handleHoveredIndexChange = (index: number) => {
    onHoveredIndexChange(index);
  };

  const handleListToggle = useCallback(
    (toggle: boolean) => {
      onOpen(toggle);
    },
    [onOpen]
  );

  const handleItemSelect = useCallback(
    (index: number) => {
      onChange(items[index]);
    },
    [onChange, items]
  );

  const { onKeyDown: navigate, updateListPosition } = useKeyboardListNavigation(
    {
      itemsLength: items.length,
      onSelect: handleItemSelect,
      onToggle: handleListToggle,
      isOpened,
      /**
       * The hook scrolls the element it gets and uses only its HTMLElement
       * API, so the viewport fits despite the HTMLUListElement type.
       */
      listRef:
        viewportRef as MutableRefObject<HTMLElement> as MutableRefObject<HTMLUListElement>,
      /**
       * A value that is gone from the children highlights nothing:
       * without an index the hook would highlight the first option.
       */
      hoveredIndex: value ? (itemsMap[value.value] ?? -1) : hoveredIndex,
      onHoveredIndexChange: handleHoveredIndexChange,
    }
  );

  /**
   * Sets the navigation of this render before the browser paints,
   * so the other parts of the box never call a stale one.
   */
  useLayoutEffect(() => {
    registerNavigation({
      onKeyDown: navigate,
      highlightOption: updateListPosition,
    });
  });

  useLayoutEffect(() => {
    return () => {
      registerNavigation(null);
    };
  }, [registerNavigation]);

  /**
   * Escape is left to the list box, which closes the list once for every
   * part. The navigation would close it by `code`, which differs from `key`
   * when Escape is mapped to another key.
   */
  const handleKeyDown = (event: KeyboardEvent<L>) => {
    onKeyDown?.(event);

    if (!event.defaultPrevented && event.key !== 'Escape') {
      navigate(event);
    }
  };

  return (
    <DropdownListViewport ref={viewportRef}>
      <ul
        {...rest}
        ref={mergeRefs(listRef, ref)}
        className={cx(s.list, className)}
        role="list"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {children}
      </ul>
    </DropdownListViewport>
  );
});

OptionList.displayName = OPTIONS_DISPLAY_NAME;
