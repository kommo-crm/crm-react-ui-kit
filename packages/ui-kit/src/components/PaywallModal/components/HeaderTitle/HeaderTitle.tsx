import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalHeaderTitleProps } from './HeaderTitle.props';

const DISPLAY_NAME = 'PaywallModal.HeaderTitle';

type El = HTMLHeadingElement;

export const HeaderTitle = forwardRef<El, PaywallModalHeaderTitleProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    usePaywallModalContext(DISPLAY_NAME);

    return (
      <BaseModal.Title {...rest} ref={ref} className={cx(s.title, className)} />
    );
  }
);

HeaderTitle.displayName = DISPLAY_NAME;
