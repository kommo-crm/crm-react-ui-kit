import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';
import {
  ScrollArea,
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
} from '@ui-kit/components/ScrollArea';

import { useBaseModalContext } from '../../BaseModal.context';

import { styles as s } from '../../BaseModal.styles';

import { type BaseModalDialogProps } from './Dialog.props';

import { Container } from './components/Container';

const DISPLAY_NAME = 'BaseModal.Dialog';

/**
 * The scrollbar lies over the side margin of the window, so the window doesn't
 * move when it appears. It stands at the edge of the screen, so its track has no
 * rounded corners.
 */
const DialogScrollAreaTheme: ScrollAreaThemeType = {
  ...ScrollAreaSurfaceTheme,
  '--crm-ui-kit-scroll-area-scrollbar-offset': '0px',
  '--crm-ui-kit-scroll-area-track-border-radius': '0px',
};

type El = HTMLDivElement;

export const Dialog = forwardRef<El, BaseModalDialogProps>((props, ref) => {
  const { themeClassName } = useBaseModalContext(DISPLAY_NAME);

  return (
    <CoreModal.Portal>
      <CoreModal.Overlay className={cx(s.overlay, themeClassName)}>
        <ScrollArea theme={DialogScrollAreaTheme} className={s.scroll_area}>
          <Container {...props} ref={ref} />
        </ScrollArea>
      </CoreModal.Overlay>
    </CoreModal.Portal>
  );
});

Dialog.displayName = DISPLAY_NAME;
