import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';
import { useCoreModalContext } from '@ui-kit/components/CoreModal/CoreModal.context';
import {
  ScrollArea,
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
} from '@ui-kit/components/ScrollArea';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type BaseModalDialogProps } from './Dialog.props';
import { type BaseModalDialogThemeType } from './Dialog.themes';

import { Container } from './components/Container';

import s from './BaseModalDialog.module.css';

const DISPLAY_NAME = 'BaseModal.Dialog';

const DialogScrollAreaTheme: ScrollAreaThemeType = {
  ...ScrollAreaSurfaceTheme,
  '--crm-ui-kit-scroll-area-scrollbar-size':
    'var(--crm-ui-kit-base-modal-dialog-scrollbar-size)',
  '--crm-ui-kit-scroll-area-scrollbar-offset':
    'var(--crm-ui-kit-base-modal-dialog-scrollbar-offset)',
  '--crm-ui-kit-scroll-area-track-background':
    'var(--crm-ui-kit-base-modal-dialog-scrollbar-track-background)',
  '--crm-ui-kit-scroll-area-track-border-radius':
    'var(--crm-ui-kit-base-modal-dialog-scrollbar-track-border-radius)',
  '--crm-ui-kit-scroll-area-thumb-background':
    'var(--crm-ui-kit-base-modal-dialog-scrollbar-thumb-background)',
  '--crm-ui-kit-scroll-area-thumb-border-radius':
    'var(--crm-ui-kit-base-modal-dialog-scrollbar-thumb-border-radius)',
  '--crm-ui-kit-scroll-area-thumb-offset':
    'var(--crm-ui-kit-base-modal-dialog-scrollbar-thumb-offset)',
};

type El = HTMLDivElement;

export const Dialog = forwardRef<El, BaseModalDialogProps>((props, ref) => {
  const { theme, ...rest } = props;

  const { isOpen } = useCoreModalContext(DISPLAY_NAME);

  const themeClassName = useThemeClassName<BaseModalDialogThemeType>(theme);

  return (
    <CoreModal.Portal>
      <CoreModal.Overlay className={cx(s.overlay, themeClassName)}>
        <ScrollArea
          theme={DialogScrollAreaTheme}
          className={cx(s.scroll_area, { [s.scroll_area_closed]: !isOpen })}
        >
          <div className={s.content}>
            <Container {...rest} ref={ref} />
          </div>
        </ScrollArea>
      </CoreModal.Overlay>
    </CoreModal.Portal>
  );
});

Dialog.displayName = DISPLAY_NAME;
