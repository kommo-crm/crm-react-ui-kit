import React, {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { useOnOutsideClick } from '@kommo-crm/react-hooks';

import { DropdownList as BaseList } from '@ui-kit/components/DropdownList';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';
import { LIST_DISPLAY_NAME } from '../../Select.parts';

import { SelectItem } from '../../Select.types';

import { isOption } from '../../utils/isOption';

import { Content } from '../Content';

import { ListProps } from './List.props';
import { ListPortal } from './ListPortal';
import { positionList } from './positionList';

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
    const list = listRef.current;

    if (isOpened && popupRef.current && list) {
      return positionList(
        popupRef.current,
        () => list.focus({ preventScroll: true }),
        buttonRef.current
      );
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
