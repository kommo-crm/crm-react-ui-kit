import React, { forwardRef, useRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';
import { useCoreModalContext } from '@ui-kit/components/CoreModal/CoreModal.context';
import { Spinner, type SpinnerTheme } from '@ui-kit/components/Spinner';

import { type BaseModalDialogProps } from '../../Dialog.props';

import s from './BaseModalDialogContainer.module.css';

const DISPLAY_NAME = 'BaseModal.Dialog';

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

type ContainerProps = Omit<BaseModalDialogProps, 'theme'>;

/**
 * Container of the window or its loader. Lives as long as the window is
 * mounted, so the next opening may show the loader again.
 */
export const Container = forwardRef<El, ContainerProps>((props, ref) => {
  const { className, style, isLoading = false, children, ...rest } = props;

  const { isOpen } = useCoreModalContext(DISPLAY_NAME);

  const hasBeenShownRef = useRef(false);

  /**
   * The content that is ready only during the exit animation is not mounted: its
   * effects would run in a closed window.
   */
  if (!isLoading && isOpen) {
    hasBeenShownRef.current = true;
  }

  /**
   * The node stays the same, so the layer and the focus are not lost when the
   * window replaces the loader.
   */
  if (!hasBeenShownRef.current) {
    return (
      <CoreModal.Dialog aria-busy {...rest} ref={ref} className={s.loader}>
        <Spinner theme={LoaderSpinnerTheme} />
      </CoreModal.Dialog>
    );
  }

  return (
    <CoreModal.Dialog
      {...rest}
      ref={ref}
      className={cx(s.dialog, className)}
      style={style}
    >
      {children}
    </CoreModal.Dialog>
  );
});

Container.displayName = DISPLAY_NAME;
