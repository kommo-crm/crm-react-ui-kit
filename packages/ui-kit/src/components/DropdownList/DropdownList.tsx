import React, { forwardRef, useRef } from 'react';
import cx from 'classnames';
import { useKeyboardListNavigation } from '@kommo-crm/react-hooks';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { ScrollArea } from '@ui-kit/components/ScrollArea';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { DropdownListProps } from './DropdownList.props';
import {
  DropdownListScrollAreaTheme,
  DropdownListThemeType,
} from './DropdownList.theme';

import s from './DropdownList.module.css';

type L = HTMLUListElement;

type Props = Omit<DropdownListProps, 'onScroll'> & {
  popupRef?: React.Ref<HTMLDivElement>;
  onScroll?: React.UIEventHandler<HTMLElement>;
};

export const DropdownList = forwardRef<L, Props>((props, ref) => {
  const {
    className = '',
    popupRef,
    onScroll,
    theme,
    children,
    isOpened,
    hoveredIndex = 0,
    onSelect = noop,
    onToggle = noop,
    onHoveredIndexChange = noop,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<DropdownListThemeType>(theme);

  const listRef = useRef<L>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const highlightOption = (index: number) => {
    const viewport = viewportRef.current;
    const option = listRef.current?.children[index];

    if (viewport && option instanceof HTMLElement) {
      const offset =
        option.getBoundingClientRect().top -
        viewport.getBoundingClientRect().top;

      viewport.scrollTop +=
        offset - (viewport.clientHeight - option.offsetHeight) / 2;
    }

    onHoveredIndexChange(index);
  };

  /**
   * Keep keyboard navigation active while dragging the scrollbar.
   */
  const handlePopupMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!listRef.current?.contains(event.target as Node)) {
      event.preventDefault();
    }
  };

  const { onKeyDown } = useKeyboardListNavigation({
    itemsLength: React.Children.toArray(children).length,
    onSelect,
    onToggle,
    isOpened,
    listRef,
    hoveredIndex,
    onHoveredIndexChange: highlightOption,
  });

  return (
    isOpened && (
      <div
        role="presentation"
        ref={popupRef}
        className={cx(s.popup, themeClassName, className)}
        onMouseDown={handlePopupMouseDown}
      >
        <ScrollArea
          ref={viewportRef}
          theme={DropdownListScrollAreaTheme}
          className={s.scroll_area}
          onScroll={onScroll}
          tabIndex={-1}
        >
          <ul
            ref={mergeRefs(listRef, ref)}
            onKeyDown={onKeyDown}
            tabIndex={0}
            className={s.list}
            role="list"
            {...rest}
          >
            {children}
          </ul>
        </ScrollArea>
      </div>
    )
  );
});

DropdownList.displayName = 'DropdownList';
