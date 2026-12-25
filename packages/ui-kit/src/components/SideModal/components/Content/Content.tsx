import React, { forwardRef, useState } from 'react';
import cx from 'classnames';

import {
  ScrollArea,
  ScrollAreaSurfaceTheme,
  type ScrollAreaVisibilityState,
} from '@ui-kit/components/ScrollArea';

import { useSideModalContext } from '../../SideModal.context';

import { styles as s } from '../../SideModal.styles';

import { type SideModalContentProps } from './Content.props';

const DISPLAY_NAME = 'SideModal.Content';

type El = HTMLDivElement;

export const Content = forwardRef<El, SideModalContentProps>((props, ref) => {
  const { className, ...rest } = props;

  useSideModalContext(DISPLAY_NAME);

  const [isScrollable, setIsScrollable] = useState(false);

  const handleScrollVisibilityChange = (state: ScrollAreaVisibilityState) => {
    setIsScrollable(
      state.isContentClippedAtTop || state.isContentClippedAtBottom
    );
  };

  return (
    <ScrollArea
      theme={ScrollAreaSurfaceTheme}
      className={s.scroll_area}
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
