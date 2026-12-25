import React, { forwardRef, useRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';
import { useCoreModalContext } from '@ui-kit/components/CoreModal/CoreModal.context';
import {
  Spinner,
  SpinnerPrimaryTheme,
  type SpinnerTheme,
} from '@ui-kit/components/Spinner';

import { styles as s } from '../../../../BaseModal.styles';

import { type BaseModalDialogProps } from '../../Dialog.props';

const DISPLAY_NAME = 'BaseModal.Dialog';

const LoaderSpinnerTheme: SpinnerTheme = {
  ...SpinnerPrimaryTheme,
  '--crm-ui-kit-spinner-border-color': 'var(--crm-ui-kit-color-white)',
};

type El = HTMLDivElement;

/**
 * Container of the window or its loader. Lives as long as the window is
 * mounted, so the next opening may show the loader again.
 */
export const Container = forwardRef<El, BaseModalDialogProps>((props, ref) => {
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
