import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalDescriptionProps } from './Description.props';

const DISPLAY_NAME = 'PaywallModal.Description';

type El = HTMLDivElement;

export const Description = forwardRef<El, PaywallModalDescriptionProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    usePaywallModalContext(DISPLAY_NAME);

    return (
      <CoreModal.Description
        {...rest}
        ref={ref}
        className={cx(s.description, className)}
      />
    );
  }
);

Description.displayName = DISPLAY_NAME;
