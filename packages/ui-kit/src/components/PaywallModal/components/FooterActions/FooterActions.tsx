import React, { forwardRef } from 'react';
import cx from 'classnames';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalFooterActionsProps } from './FooterActions.props';

const DISPLAY_NAME = 'PaywallModal.FooterActions';

type El = HTMLDivElement;

export const FooterActions = forwardRef<El, PaywallModalFooterActionsProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    usePaywallModalContext(DISPLAY_NAME);

    return (
      <div {...rest} ref={ref} className={cx(s.footer_actions, className)} />
    );
  }
);

FooterActions.displayName = DISPLAY_NAME;
