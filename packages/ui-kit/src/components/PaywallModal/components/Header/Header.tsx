import React, { forwardRef } from 'react';
import cx from 'classnames';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalHeaderProps } from './Header.props';

const DISPLAY_NAME = 'PaywallModal.Header';

type El = HTMLDivElement;

export const Header = forwardRef<El, PaywallModalHeaderProps>((props, ref) => {
  const { className, ...rest } = props;

  /**
   * With the media the ribbon stands above it, not above the header.
   */
  const { hasAsideContent, hasRibbon } = usePaywallModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        s.header,
        { [s.header_under_ribbon]: hasRibbon && !hasAsideContent },
        className
      )}
    />
  );
});

Header.displayName = DISPLAY_NAME;
