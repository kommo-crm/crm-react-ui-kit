import React, {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { useOnOutsideClick } from '@kommo-crm/react-hooks';

import { Portal } from '@ui-kit/components/Portal';

import { DropdownList as BaseList } from '@ui-kit/components/DropdownList';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';

import { SelectItem } from '../../Select.types';

import { ListPortalProps, ListProps } from './List.props';
import { positionList } from './positionList';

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
  const { container, children, theme, className } = props;

  const {
    isOpened,
    onOpen,
    onHoveredIndexChange,
    onChange = noop,
    hoveredIndex,
    value,
    buttonRef,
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

  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const handleOutsideClick = useCallback(() => {
    if (isOpened) {
      onOpen(false);
    }
  }, [isOpened]);

  useOnOutsideClick({
    ref: popupRef,
    handler: handleOutsideClick,
  });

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

  useLayoutEffect(() => {
    if (isOpened && popupRef.current && listRef.current) {
      return positionList(popupRef.current, listRef.current, buttonRef.current);
    }

    return undefined;
  }, [isOpened, container, buttonRef]);

  useEffect(() => {
    /**
     * When opening the list, we transfer focus to it. A layout effect is too
     * early: a Select that closes in the same update returns the focus to its
     * button later.
     */
    if (isOpened) {
      listRef.current?.focus({ preventScroll: true });
    }
  }, [isOpened]);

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
        {children}
      </BaseList>
    </ListPortal>
  );
});

List.displayName = DISPLAY_NAME;
