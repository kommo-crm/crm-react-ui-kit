import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalDialogProps } from './Dialog.props';
import { type SideModalDialogThemeType } from './Dialog.themes';

import s from './SideModalDialog.module.css';

const DISPLAY_NAME = 'SideModal.Dialog';

type El = HTMLDivElement;

export const Dialog = forwardRef<El, SideModalDialogProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<SideModalDialogThemeType>(theme);

  const { hasCloseCrossButton } = useSideModalContext(DISPLAY_NAME);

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
