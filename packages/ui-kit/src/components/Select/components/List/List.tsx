import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import { usePageLayer } from '@kommo-crm/page-layers/react';
import { useOnOutsideClick } from '@kommo-crm/react-hooks';

import { DropdownList as BaseList } from '@ui-kit/components/DropdownList';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { useListLayer, useListPosition } from '../../hooks';
import { useSelectContext } from '../../Select.context';
import { LIST_DISPLAY_NAME } from '../../Select.parts';

import { SelectItem } from '../../Select.types';

import { isOption } from '../../utils/isOption';

import { Content } from '../Content';
import { ItemSlotContext } from '../Item/Item.context';

import { ListProps } from './List.props';
import { ListPortal } from './ListPortal';

type L = HTMLUListElement;

const ItemList = forwardRef<L, ListProps>((props, ref) => {
  const { container, children, theme, className } = props;

  const {
    isOpened,
    onOpen,
    onHoveredIndexChange,
    onChange = noop,
    hoveredIndex,
    value,
    buttonRef,
    anchorRef,
  } = useSelectContext(LIST_DISPLAY_NAME);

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

  const options = useMemo(
    () =>
      React.Children.toArray(children).map((child, index) =>
        React.isValidElement(child) ? (
          <ItemSlotContext.Provider key={child.key} value={{ index, id: null }}>
            {child}
          </ItemSlotContext.Provider>
        ) : (
          child
        )
      ),
    [children]
  );

  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  /**
   * The button toggles the list itself. The path of the event, unlike
   * `contains`, keeps an option that its own click has removed.
   */
  const closeOnOutsideClick = (event: MouseEvent) => {
    if (
      popupRef.current &&
      !event.composedPath().includes(popupRef.current) &&
      !(
        event.target instanceof Node &&
        buttonRef.current?.contains(event.target)
      )
    ) {
      onOpen(false);
    }
  };

  const outsideClickRef = useRef(closeOnOutsideClick);

  outsideClickRef.current = closeOnOutsideClick;

  /**
   * The handler changes only when the list opens or closes: a new handler
   * moves the list to the top of the stack of `useOnOutsideClick`, above
   * a nested open list.
   */
  const handleOutsideClick = useCallback(
    (event: MouseEvent) => {
      if (isOpened) {
        outsideClickRef.current(event);
      }
    },
    [isOpened]
  );

  useOnOutsideClick({
    ref: popupRef,
    handler: handleOutsideClick,
  });

  usePageLayer({ ref: popupRef, isOpen: isOpened });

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

  const focusList = useCallback(() => {
    listRef.current?.focus({ preventScroll: true });
  }, []);

  useListLayer({ isOpened, popupRef, buttonRef, container });

  useListPosition({
    isOpened,
    popupRef,
    buttonRef,
    anchorRef,
    container,
    onFocusRequest: focusList,
  });

  useEffect(() => {
    /**
     * When opening the list, we transfer focus to it. A layout effect is too
     * early: a Select that closes in the same update returns the focus to its
     * button later.
     */
    if (isOpened) {
      focusList();
    }
  }, [isOpened, focusList]);

  return (
    <ListPortal container={container}>
      <BaseList
        popupRef={popupRef}
        className={className}
        ref={mergeRefs(listRef, ref)}
        isOpened={isOpened}
        theme={theme}
        onHoveredIndexChange={handleHoveredIndexChange}
        onToggle={handleListToggle}
        onSelect={handleItemSelect}
        hoveredIndex={value ? itemsMap[value.value] : hoveredIndex}
      >
        {options}
      </BaseList>
    </ListPortal>
  );
});

ItemList.displayName = 'ItemList';

export const List = forwardRef<L, ListProps>((props, ref) => {
  const { children, className, container, theme } = props;

  const hasParts = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && !isOption(child)
  );

  return hasParts ? (
    <Content
      className={className}
      container={container}
      theme={theme}
      optionsRef={ref}
    >
      {children}
    </Content>
  ) : (
    <ItemList {...props} ref={ref} />
  );
});

List.displayName = LIST_DISPLAY_NAME;
