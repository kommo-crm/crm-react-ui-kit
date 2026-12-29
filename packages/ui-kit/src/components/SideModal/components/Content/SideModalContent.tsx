import React, { forwardRef, useState } from 'react';
import cx from 'classnames';

import {
  ScrollArea,
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
  type ScrollAreaVisibilityState,
} from '@ui-kit/components/ScrollArea';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalContentProps } from './Content.props';
import { type SideModalContentThemeType } from './Content.themes';

import s from './SideModalContent.module.css';

const DISPLAY_NAME = 'SideModal.Content';

const ContentScrollAreaTheme: ScrollAreaThemeType = {
  ...ScrollAreaSurfaceTheme,
  '--crm-ui-kit-scroll-area-scrollbar-size':
    'var(--crm-ui-kit-side-modal-content-scrollbar-size)',
  '--crm-ui-kit-scroll-area-scrollbar-offset':
    'var(--crm-ui-kit-side-modal-content-scrollbar-offset)',
  '--crm-ui-kit-scroll-area-track-background':
    'var(--crm-ui-kit-side-modal-content-scrollbar-track-background)',
  '--crm-ui-kit-scroll-area-track-border-radius':
    'var(--crm-ui-kit-side-modal-content-scrollbar-track-border-radius)',
  '--crm-ui-kit-scroll-area-thumb-background':
    'var(--crm-ui-kit-side-modal-content-scrollbar-thumb-background)',
  '--crm-ui-kit-scroll-area-thumb-border-radius':
    'var(--crm-ui-kit-side-modal-content-scrollbar-thumb-border-radius)',
  '--crm-ui-kit-scroll-area-thumb-offset':
    'var(--crm-ui-kit-side-modal-content-scrollbar-thumb-offset)',
};

type El = HTMLDivElement;

export const Content = forwardRef<El, SideModalContentProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<SideModalContentThemeType>(theme);

  useSideModalContext(DISPLAY_NAME);

  const [isScrollable, setIsScrollable] = useState(false);

  const handleScrollVisibilityChange = (state: ScrollAreaVisibilityState) => {
    setIsScrollable(
      state.isContentClippedAtTop || state.isContentClippedAtBottom
    );
  };

  return (
    <ScrollArea
      theme={ContentScrollAreaTheme}
      className={cx(s.scroll_area, themeClassName)}
      /**
       * The focus is on the panel, and the keys scroll only what holds the
       * focus. A text without buttons would be out of reach.
       */
      tabIndex={isScrollable ? 0 : undefined}
      onScrollVisibilityChange={handleScrollVisibilityChange}
    >
      <div {...rest} ref={ref} className={cx(s.content, className)} />
    </ScrollArea>
  );
});

Content.displayName = DISPLAY_NAME;
