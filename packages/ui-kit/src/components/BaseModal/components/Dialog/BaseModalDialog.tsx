import React, { forwardRef, useRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';
import { useCoreModalContext } from '@ui-kit/components/CoreModal/CoreModal.context';
import { ModalOverlay } from '@ui-kit/components/CoreModal/components/Overlay';
import { useIsLoaderShown } from '@ui-kit/components/CoreModal/hooks';
import {
  ScrollArea,
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
} from '@ui-kit/components/ScrollArea';
import { Spinner, type SpinnerTheme } from '@ui-kit/components/Spinner';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { BaseModalDialogProvider } from '../../BaseModal.context';

import { type BaseModalDialogProps } from './Dialog.props';
import { type BaseModalDialogThemeType } from './Dialog.themes';

import { useFixedTop } from './hooks';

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

const LoaderSpinnerTheme: SpinnerTheme = {
  '--crm-ui-kit-spinner-circle-size':
    'var(--crm-ui-kit-base-modal-dialog-spinner-size)',
  '--crm-ui-kit-spinner-border-width':
    'var(--crm-ui-kit-base-modal-dialog-spinner-border-width)',
  '--crm-ui-kit-spinner-border-style':
    'var(--crm-ui-kit-base-modal-dialog-spinner-border-style)',
  '--crm-ui-kit-spinner-border-color':
    'var(--crm-ui-kit-base-modal-dialog-spinner-border-color)',
};

type El = HTMLDivElement;

interface WindowProps extends Omit<BaseModalDialogProps, 'theme'> {
  overlayClassName: string;
}

/**
 * Lives as long as the window is mounted, so the next opening may show the
 * loader and center the window again.
 */
const Window = forwardRef<El, WindowProps>((props, ref) => {
  const {
    overlayClassName,
    className,
    style,
    isLoading = false,
    isAutoCentered = true,
    children,
    ...rest
  } = props;

  const { isOpen } = useCoreModalContext(DISPLAY_NAME);

  const isLoaderShown = useIsLoaderShown(isLoading, isOpen);

  const scrollAreaRef = useRef<El>(null);
  const contentRef = useRef<El>(null);

  const { top: fixedTop, center } = useFixedTop({
    scrollAreaRef,
    contentRef,
    isEnabled: !isAutoCentered && !isLoaderShown,
  });

  const isTopFixed = fixedTop !== undefined;

  return (
    <ModalOverlay
      className={cx(s.overlay, overlayClassName)}
      loader={
        isLoaderShown ? <Spinner theme={LoaderSpinnerTheme} isCentered /> : null
      }
    >
      <ScrollArea
        ref={scrollAreaRef}
        theme={DialogScrollAreaTheme}
        className={cx(s.scroll_area, { [s.scroll_area_closed]: !isOpen })}
        style={isTopFixed ? { alignSelf: 'flex-start' } : undefined}
      >
        <div
          ref={contentRef}
          className={s.content}
          style={isTopFixed ? { paddingTop: fixedTop } : undefined}
        >
          {/**
           * The node stays the same, so the layer and the focus are not lost
           * when the window replaces the loader.
           */}
          <CoreModal.Dialog
            aria-busy={isLoaderShown || undefined}
            {...rest}
            ref={ref}
            className={isLoaderShown ? s.loader : cx(s.dialog, className)}
            style={isLoaderShown ? undefined : style}
          >
            {isLoaderShown ? null : (
              <BaseModalDialogProvider center={center}>
                {children}
              </BaseModalDialogProvider>
            )}
          </CoreModal.Dialog>
        </div>
      </ScrollArea>
    </ModalOverlay>
  );
});

Window.displayName = `${DISPLAY_NAME}.Window`;

export const Dialog = forwardRef<El, BaseModalDialogProps>((props, ref) => {
  const { theme, ...rest } = props;

  useCoreModalContext(DISPLAY_NAME);

  const themeClassName = useThemeClassName<BaseModalDialogThemeType>(theme);

  return (
    <CoreModal.Portal>
      <Window {...rest} ref={ref} overlayClassName={themeClassName} />
    </CoreModal.Portal>
  );
});

Dialog.displayName = DISPLAY_NAME;
