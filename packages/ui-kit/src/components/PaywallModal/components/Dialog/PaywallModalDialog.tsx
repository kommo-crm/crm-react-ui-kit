import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalDialogProps } from './Dialog.props';

import s from './PaywallModalDialog.module.css';

const DISPLAY_NAME = 'PaywallModal.Dialog';

type El = HTMLDivElement;

export const Dialog = forwardRef<El, PaywallModalDialogProps>((props, ref) => {
  const { className, children, ...rest } = props;

  const { hasAsideContent } = usePaywallModalContext(DISPLAY_NAME);

  return (
    <BaseModal.Dialog {...rest} ref={ref} className={cx(s.dialog, className)}>
      <div
        className={cx(s.body, { [s.body_with_aside_content]: hasAsideContent })}
      >
        {children}
      </div>
    </BaseModal.Dialog>
  );
});

Dialog.displayName = DISPLAY_NAME;
