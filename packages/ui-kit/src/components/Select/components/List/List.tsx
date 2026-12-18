import React, {
  type FocusEvent,
  forwardRef,
  MutableRefObject,
  useCallback,
  useMemo,
  useRef,
} from 'react';

import { useKeyboardListNavigation } from '@kommo-crm/react-hooks';

import { Portal } from '@ui-kit/components/Portal';

import { DropdownList as BaseList } from '@ui-kit/components/DropdownList';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';

import { SelectItem } from '../../Select.types';

import {
  useListFocusLeave,
  useListOutsideClick,
  useListPlacement,
} from './hooks';

import { SelectListProvider } from './List.context';

import { ListPortalProps, ListProps } from './List.props';

import s from './List.module.css';

type L = HTMLUListElement;

const DISPLAY_NAME = 'Select.List';

const ListPortal = (props: ListPortalProps) => {
  const { container, children } = props;

  return container ? (
    <Portal container={container}>{children}</Portal>
  ) : (
    children
  );
};

export const List = forwardRef<L, ListProps>((props, ref) => {
  const {
    container,
    children,
    theme,
    className,
    footer,
    collisionBoundary,
    avoidCollisions,
  } = props;

  const {
    isOpened,
    onOpen,
    onFocusLeave,
    onHoveredIndexChange,
    onChange = noop,
    hoveredIndex,
    value,
  } = useSelectContext(DISPLAY_NAME);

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

  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const { style, setListRef } = useListPlacement({
    isOpened,
    focusRef: listRef,
    boxRef: containerRef,
    collisionBoundary,
    avoidCollisions,
  });

  /**
   * A new callback ref on every render would reset the floating element
   * and rerender the list again.
   */
  const containerRefs = useMemo(
    () => mergeRefs<HTMLDivElement>(containerRef, setListRef),
    [setListRef]
  );

  const handleOutsideClick = useCallback(() => {
    onOpen(false);
  }, [onOpen]);

  const outsideClickHandlers = useListOutsideClick({
    isOpened,
    boxRef: containerRef,
    onOutsideClick: handleOutsideClick,
  });

  const focusLeaveHandlers = useListFocusLeave({
    isOpened,
    boxRef: containerRef,
    listRef,
    onFocusLeave,
  });

  const handleFocusCapture = (event: FocusEvent<HTMLElement>) => {
    outsideClickHandlers.onFocusCapture(event);
    focusLeaveHandlers.onFocusCapture(event);
  };

  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    outsideClickHandlers.onBlurCapture(event);
    focusLeaveHandlers.onBlurCapture(event);
  };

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

  const { onKeyDown, updateListPosition } = useKeyboardListNavigation({
    itemsLength: items.length,
    onSelect: handleItemSelect,
    onToggle: handleListToggle,
    isOpened,
    /**
     * The hook scrolls the element it gets and uses only its HTMLElement API,
     * so the viewport fits despite the HTMLUListElement type.
     */
    listRef:
      viewportRef as MutableRefObject<HTMLElement> as MutableRefObject<HTMLUListElement>,
    hoveredIndex: value ? itemsMap[value.value] : hoveredIndex,
    onHoveredIndexChange: handleHoveredIndexChange,
  });

  return (
    <ListPortal container={container}>
      <SelectListProvider
        onKeyDown={onKeyDown}
        highlightOption={updateListPosition}
      >
        <BaseList
          className={className}
          ref={containerRefs}
          viewportRef={viewportRef}
          isOpened={isOpened}
          theme={theme}
          style={style}
          footer={footer}
          onClickCapture={outsideClickHandlers.onClickCapture}
          onFocusCapture={handleFocusCapture}
          onBlurCapture={handleBlurCapture}
        >
          <ul
            ref={mergeRefs(listRef, ref)}
            className={s.list}
            role="list"
            tabIndex={0}
            onKeyDown={onKeyDown}
          >
            {children}
          </ul>
        </BaseList>
      </SelectListProvider>
    </ListPortal>
  );
});

List.displayName = DISPLAY_NAME;
