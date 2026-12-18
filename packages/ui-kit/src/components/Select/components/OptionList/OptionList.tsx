import React, {
  forwardRef,
  type KeyboardEvent,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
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

import {
  SelectSearchStateContext,
  useSelectListContext,
} from '../Content/Content.context';

import { ItemIndexContext } from '../Item/Item.context';

import { OptionListProps } from './OptionList.props';

import s from '../List/List.module.css';

type L = HTMLUListElement;

type OptionElement = ReactElement<{ item: SelectItem }>;

/**
 * Checks whether a child is an option: an element with the prop `item`,
 * e.g. `Select.Item` or a wrapper that takes `item`.
 */
const isOption = (child: ReactNode): child is OptionElement => {
  return (
    React.isValidElement<{ item?: SelectItem }>(child) &&
    child.props.item !== undefined
  );
};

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

  const searchState = useContext(SelectSearchStateContext);

  const query = searchState?.query ?? '';
  const filter = searchState?.filter ?? null;

  /**
   * The filter is created once per query: the consumer prepares layouts
   * and transliteration for a query, not for each option.
   */
  const matches = useMemo(() => {
    return query && filter ? filter(query) : null;
  }, [query, filter]);

  /**
   * The index of an option is its position among the shown options:
   * the navigation finds an option by `li:nth-child`. Children that are
   * not options render after the `ul`.
   */
  const {
    options,
    rest: restChildren,
    items,
    itemsMap,
  } = useMemo(() => {
    const map: Record<string, number> = {};
    const shown: OptionElement[] = [];
    const others: ReactNode[] = [];

    React.Children.toArray(children).forEach((child) => {
      if (!isOption(child)) {
        others.push(child);
      } else if (!matches || matches(child.props.item)) {
        map[child.props.item.value] = shown.length;
        shown.push(child);
      }
    });

    return {
      options: shown,
      rest: others,
      items: shown.map((child) => ({ ...child.props.item })),
      itemsMap: map,
    };
  }, [children, matches]);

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
       * With a query the highlight is the one of the Select: the query
       * moves it to the first found option, not to the value.
       */
      hoveredIndex:
        value && !query ? (itemsMap[value.value] ?? -1) : hoveredIndex,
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

  const appliedQueryRef = useRef(query);

  /**
   * A new query highlights the first found option, an empty one the value,
   * as on open. It runs before the browser paints, so Enter after
   * `flushSync` in the search field selects from the new options.
   */
  useLayoutEffect(() => {
    if (appliedQueryRef.current === query) {
      return;
    }

    appliedQueryRef.current = query;

    const valueIndex = value ? itemsMap[value.value] : undefined;

    updateListPosition(query || valueIndex === undefined ? 0 : valueIndex);
  });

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
        {options.map((option, index) => (
          <ItemIndexContext.Provider key={option.key} value={index}>
            {option}
          </ItemIndexContext.Provider>
        ))}
      </ul>
      {restChildren}
    </DropdownListViewport>
  );
});

OptionList.displayName = OPTIONS_DISPLAY_NAME;
