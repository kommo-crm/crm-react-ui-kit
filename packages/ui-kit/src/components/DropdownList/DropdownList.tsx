import React, { forwardRef, type ReactNode } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import {
  ScrollArea,
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
} from '@ui-kit/components/ScrollArea';

import { DropdownListProps } from './DropdownList.props';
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
const isRendered = (node: ReactNode) => {
  return (
    node !== null &&
    node !== undefined &&
    node !== '' &&
    typeof node !== 'boolean'
  );
};

export const DropdownList = forwardRef<D, DropdownListProps>((props, ref) => {
  const {
    className = '',
    theme,
    children,
    isOpened,
    viewportRef,
    header,
    footer,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<DropdownListThemeType>(theme);

  return (
    isOpened && (
      <div
        ref={ref}
        className={cx(s.list, themeClassName, className)}
        {...rest}
      >
        {isRendered(header) && <div className={s.header}>{header}</div>}

        <ScrollArea
          ref={viewportRef}
          className={s.scroll_area}
          theme={scrollAreaTheme}
        >
          {children}
        </ScrollArea>

        {isRendered(footer) && <div className={s.footer}>{footer}</div>}
      </div>
    )
  );
});

DropdownList.displayName = 'DropdownList';
