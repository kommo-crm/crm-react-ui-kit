import React, { forwardRef, useMemo, useRef } from 'react';
import cx from 'classnames';
import * as RadixScrollArea from '@radix-ui/react-scroll-area';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useScrollVisibility, useThumbFallback } from './hooks';

import { type ScrollAreaProps } from './ScrollArea.props';
import { type ScrollAreaThemeType } from './ScrollArea.themes';

import s from './ScrollArea.module.css';

type El = HTMLDivElement;

/**
 * Like a native scrollbar, this one doesn't take the focus from a field.
 */
const handleScrollbarMouseDown = (event: React.MouseEvent) => {
  event.preventDefault();
};

export const ScrollArea = forwardRef<El, ScrollAreaProps>((props, ref) => {
  const {
    className = '',
    style,
    theme,
    type = 'auto',
    scrollHideDelay = 600,
    isScrollbarHidden = false,
    isFadeEnabled = false,
    onScrollVisibilityChange,
    onScroll,
    children,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<ScrollAreaThemeType>(theme);

  const isVisibilityTracked =
    isFadeEnabled || Boolean(onScrollVisibilityChange);

  const rootRef = useRef<El>(null);
  const viewportRef = useRef<El>(null);
  const scrollbarRef = useRef<El>(null);

  /**
   * A new merged callback on every render would make React detach
   * and reattach every ref, including the consumer's one.
   */
  const mergedViewportRef = useMemo(() => mergeRefs(viewportRef, ref), [ref]);

  const { isContentClippedAtTop, isContentClippedAtBottom, updateVisibility } =
    useScrollVisibility({
      isEnabled: isVisibilityTracked,
      viewportRef,
      onChange: onScrollVisibilityChange,
    });

  /**
   * With hover and scroll types Radix hides the scrollbar on its own timers,
   * a permanently mounted one would break them.
   */
  const isScrollbarPersistent = type === 'auto' || type === 'always';

  const { updateThumb } = useThumbFallback({
    isEnabled: isScrollbarPersistent && !isScrollbarHidden,
    type,
    rootRef,
    viewportRef,
    scrollbarRef,
  });

  const handleScroll = (event: React.UIEvent<El>) => {
    onScroll?.(event);
    updateVisibility();
    updateThumb();
  };

  return (
    <RadixScrollArea.Root
      className={cx(s.scroll_area, themeClassName, className)}
      ref={rootRef}
      style={style}
      type={type}
      scrollHideDelay={scrollHideDelay}
      data-type={type}
      data-fade-top={(isFadeEnabled && isContentClippedAtTop) || undefined}
      data-fade-bottom={
        (isFadeEnabled && isContentClippedAtBottom) || undefined
      }
    >
      <RadixScrollArea.Scrollbar
        ref={scrollbarRef}
        forceMount={isScrollbarPersistent || undefined}
        orientation="vertical"
        className={cx(s.scrollbar, {
          [s.scrollbar_hidden]: isScrollbarHidden,
        })}
        onMouseDown={handleScrollbarMouseDown}
      >
        <RadixScrollArea.Thumb
          forceMount={isScrollbarPersistent || undefined}
          className={s.thumb}
        />
      </RadixScrollArea.Scrollbar>
      <RadixScrollArea.Viewport
        ref={mergedViewportRef}
        className={s.viewport}
        onScroll={handleScroll}
        {...rest}
      >
        {children}
      </RadixScrollArea.Viewport>
    </RadixScrollArea.Root>
  );
});

ScrollArea.displayName = 'ScrollArea';
