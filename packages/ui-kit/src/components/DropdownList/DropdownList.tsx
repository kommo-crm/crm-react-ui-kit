import React, { forwardRef, type ReactNode } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import {
  ScrollArea,
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
} from '@ui-kit/components/ScrollArea';

import {
  DropdownListProps,
  DropdownListSectionProps,
  DropdownListViewportProps,
} from './DropdownList.props';
import { DropdownListThemeType } from './DropdownList.theme';

import s from './DropdownList.module.css';

type D = HTMLDivElement;

/**
 * Surface scrollbar with a square track, as in the opened Select of the design.
 */
const scrollAreaTheme: ScrollAreaThemeType = {
  ...ScrollAreaSurfaceTheme,
  '--crm-ui-kit-scroll-area-track-border-radius': '0',
};

/**
 * Checks whether React renders anything for the node:
 * `null`, booleans and an empty string render nothing.
 */
export const isRendered = (node: ReactNode) => {
  return (
    node !== null &&
    node !== undefined &&
    node !== '' &&
    typeof node !== 'boolean'
  );
};

/**
 * The list box: the border, the radius and the theme. Its parts stand
 * in a column in the order they are given.
 */
export const DropdownList = forwardRef<D, DropdownListProps>((props, ref) => {
  const { className = '', theme, children, isOpened, ...rest } = props;

  const themeClassName = useThemeClassName<DropdownListThemeType>(theme);

  return (
    isOpened && (
      <div
        ref={ref}
        className={cx(s.list, themeClassName, className)}
        {...rest}
      >
        {children}
      </div>
    )
  );
});

DropdownList.displayName = 'DropdownList';

/**
 * The part of the list box that scrolls under the scroll bar.
 * `ref` points to the scrollable viewport.
 */
export const DropdownListViewport = forwardRef<D, DropdownListViewportProps>(
  (props, ref) => {
    const { children, onScroll } = props;

    return (
      <ScrollArea
        ref={ref}
        className={s.scroll_area}
        theme={scrollAreaTheme}
        onScroll={onScroll}
      >
        {children}
      </ScrollArea>
    );
  }
);

DropdownListViewport.displayName = 'DropdownList.Viewport';

/**
 * A part of the list box above the options that does not scroll.
 */
export const DropdownListHeader = forwardRef<D, DropdownListSectionProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    return <div ref={ref} className={cx(s.header, className)} {...rest} />;
  }
);

DropdownListHeader.displayName = 'DropdownList.Header';

/**
 * A part of the list box under the options that does not scroll.
 */
export const DropdownListFooter = forwardRef<D, DropdownListSectionProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    return <div ref={ref} className={cx(s.footer, className)} {...rest} />;
  }
);

DropdownListFooter.displayName = 'DropdownList.Footer';
