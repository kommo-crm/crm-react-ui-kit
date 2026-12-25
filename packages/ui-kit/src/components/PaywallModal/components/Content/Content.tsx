import React, { forwardRef } from 'react';
import cx from 'classnames';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalContentProps } from './Content.props';

const DISPLAY_NAME = 'PaywallModal.Content';

type El = HTMLDivElement;

export const Content = forwardRef<El, PaywallModalContentProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    usePaywallModalContext(DISPLAY_NAME);

    return <div {...rest} ref={ref} className={cx(s.content, className)} />;
  }
);

Content.displayName = DISPLAY_NAME;
