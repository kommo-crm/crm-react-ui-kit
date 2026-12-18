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

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { OPTIONS_DISPLAY_NAME } from '../../Select.parts';

import { SelectItem } from '../../Select.types';

import { useSelectListContext } from '../Content/Content.context';

import { OptionListProps } from './OptionList.props';

import s from './OptionList.module.css';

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

  useContentPart(OPTIONS_DISPLAY_NAME);

  const handleHoveredIndexChange = (index: number) => {
    onHoveredIndexChange(index);
  };

  /**
   * Enter without a highlighted option asks to open the list, which
   * is open already: the Select is told only of a change.
   */
  const handleListToggle = useCallback(
    (toggle: boolean) => {
      if (toggle !== isOpened) {
        onOpen(toggle);
      }
    },
    [onOpen, isOpened]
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
       * API, so the viewport fits despite the HTMLUListElement type. A hook
       * update that calls an API of `ul` on it breaks the scroll by the keys.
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
   * part and knows Escape by `key`. The navigation knows it by `code`,
   * so it gets neither Escape nor another key in the place of Escape.
   * A hook update that reads `key` instead still gets no Escape.
   */
  const handleKeyDown = (event: KeyboardEvent<L>) => {
    onKeyDown?.(event);

    if (
      !event.defaultPrevented &&
      event.key !== KeyboardKey.ESCAPE &&
      event.code !== 'Escape'
    ) {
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
