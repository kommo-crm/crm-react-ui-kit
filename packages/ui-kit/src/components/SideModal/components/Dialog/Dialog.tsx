import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useSideModalContext } from '../../SideModal.context';

import { styles as s } from '../../SideModal.styles';

import { type SideModalDialogProps } from './Dialog.props';

const DISPLAY_NAME = 'SideModal.Dialog';

type El = HTMLDivElement;

export const Dialog = forwardRef<El, SideModalDialogProps>((props, ref) => {
  const { className, ...rest } = props;

  const { themeClassName, hasCloseCrossButton } =
    useSideModalContext(DISPLAY_NAME);

  return (
    <CoreModal.Portal>
      <CoreModal.Overlay className={cx(s.overlay, themeClassName)}>
        <CoreModal.Dialog
          {...rest}
          ref={ref}
          className={cx(
            s.panel,
            { [s.panel_with_close_cross_button]: hasCloseCrossButton },
            className
          )}
        />
      </CoreModal.Overlay>
    </CoreModal.Portal>
  );
});

Dialog.displayName = DISPLAY_NAME;
