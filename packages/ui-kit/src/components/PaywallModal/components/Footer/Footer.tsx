import React, { forwardRef } from 'react';
import cx from 'classnames';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalFooterProps } from './Footer.props';

const DISPLAY_NAME = 'PaywallModal.Footer';

type El = HTMLDivElement;

export const Footer = forwardRef<El, PaywallModalFooterProps>((props, ref) => {
  const { className, ...rest } = props;

  usePaywallModalContext(DISPLAY_NAME);

  return <div {...rest} ref={ref} className={cx(s.footer, className)} />;
});

Footer.displayName = DISPLAY_NAME;
