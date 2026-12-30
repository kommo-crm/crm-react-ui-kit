import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';
import { useCoreModalContext } from '@ui-kit/components/CoreModal/CoreModal.context';
import { ModalOverlay } from '@ui-kit/components/CoreModal/components/Overlay';
import { useIsLoaderShown } from '@ui-kit/components/CoreModal/hooks';
import { Spinner, type SpinnerTheme } from '@ui-kit/components/Spinner';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalDialogProps } from './Dialog.props';
import { type SideModalDialogThemeType } from './Dialog.themes';

import s from './SideModalDialog.module.css';

const DISPLAY_NAME = 'SideModal.Dialog';

const LoaderSpinnerTheme: SpinnerTheme = {
  '--crm-ui-kit-spinner-circle-size':
    'var(--crm-ui-kit-side-modal-dialog-spinner-size)',
  '--crm-ui-kit-spinner-border-width':
    'var(--crm-ui-kit-side-modal-dialog-spinner-border-width)',
  '--crm-ui-kit-spinner-border-style':
    'var(--crm-ui-kit-side-modal-dialog-spinner-border-style)',
  '--crm-ui-kit-spinner-border-color':
    'var(--crm-ui-kit-side-modal-dialog-spinner-border-color)',
};

type El = HTMLDivElement;

interface PanelProps extends Omit<SideModalDialogProps, 'theme'> {
  overlayClassName: string;
}

/**
 * Lives as long as the panel is mounted, so the next opening may show the loader
 * again.
 */
const Panel = forwardRef<El, PanelProps>((props, ref) => {
  const {
    overlayClassName,
    className,
    style,
    isLoading = false,
    children,
    ...rest
  } = props;

  const { isOpen } = useCoreModalContext(DISPLAY_NAME);
  const { hasCrossCloseButton } = useSideModalContext(DISPLAY_NAME);

  const isLoaderShown = useIsLoaderShown(isLoading, isOpen);

  const panelClassName = cx(
    s.panel,
    { [s.panel_with_cross_close_button]: hasCrossCloseButton },
    className
  );

  return (
    <ModalOverlay
      className={cx(s.overlay, overlayClassName)}
      loader={
        isLoaderShown ? <Spinner theme={LoaderSpinnerTheme} isCentered /> : null
      }
    >
      {/**
       * The node stays the same, so the layer and the focus are not lost when
       * the panel replaces the loader.
       */}
      <CoreModal.Dialog
        aria-busy={isLoaderShown || undefined}
        {...rest}
        ref={ref}
        className={isLoaderShown ? s.loader : panelClassName}
        style={isLoaderShown ? undefined : style}
      >
        {isLoaderShown ? null : children}
      </CoreModal.Dialog>
    </ModalOverlay>
  );
});

Panel.displayName = `${DISPLAY_NAME}.Panel`;

export const Dialog = forwardRef<El, SideModalDialogProps>((props, ref) => {
  const { theme, ...rest } = props;

  useSideModalContext(DISPLAY_NAME);

  const themeClassName = useThemeClassName<SideModalDialogThemeType>(theme);

  return (
    <CoreModal.Portal>
      <Panel {...rest} ref={ref} overlayClassName={themeClassName} />
    </CoreModal.Portal>
  );
});

Dialog.displayName = DISPLAY_NAME;
