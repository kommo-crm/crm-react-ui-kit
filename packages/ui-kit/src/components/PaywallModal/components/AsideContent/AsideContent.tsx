import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalAsideContentProps } from './AsideContent.props';

const DISPLAY_NAME = 'PaywallModal.AsideContent';

type El = HTMLDivElement;

export const AsideContent = forwardRef<El, PaywallModalAsideContentProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    const { setHasAsideContent } = usePaywallModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasAsideContent);

    return <div {...rest} ref={ref} className={cx(s.aside, className)} />;
  }
);

AsideContent.displayName = DISPLAY_NAME;
