import React, {
  forwardRef,
  useCallback,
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
import { LIST_DISPLAY_NAME } from '../../Select.parts';

import { SelectItem } from '../../Select.types';

import { Content } from '../Content';

import { ListPortalProps, ListProps } from './List.props';
import { positionList } from './positionList';

type L = HTMLUListElement;

const ListPortal = (props: ListPortalProps) => {
  const { container, children } = props;

  return container ? (
    <Portal container={container}>{children}</Portal>
  ) : (
    children
  );
};

const ItemList = forwardRef<L, ListProps>((props, ref) => {
  const { container, children, theme, className } = props;

  const {
    isOpened,
    onOpen,
    onHoveredIndexChange,
    onChange = noop,
    hoveredIndex,
    value,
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

  const listRef = useRef<HTMLUListElement>(null);

  const handleOutsideClick = useCallback(() => {
    if (isOpened) {
      onOpen(false);
    }
  }, [isOpened]);

  useOnOutsideClick({
    ref: listRef,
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
    if (isOpened && listRef.current) {
      return positionList(listRef.current);
    }

    return undefined;
  }, [isOpened, container]);

  return (
    <ListPortal container={container}>
      <BaseList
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
    (child) =>
      React.isValidElement<{ item?: SelectItem }>(child) &&
      child.props.item === undefined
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
