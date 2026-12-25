import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalDialogProps } from './Dialog.props';

const DISPLAY_NAME = 'PaywallModal.Dialog';

type El = HTMLDivElement;

export const Dialog = forwardRef<El, PaywallModalDialogProps>((props, ref) => {
  const { className, ...rest } = props;

  const { hasAsideContent } = usePaywallModalContext(DISPLAY_NAME);

  return (
    <BaseModal.Dialog
      {...rest}
      ref={ref}
      className={cx(
        s.dialog,
        { [s.dialog_with_aside]: hasAsideContent },
        className
      )}
    />
  );
});

Dialog.displayName = DISPLAY_NAME;
