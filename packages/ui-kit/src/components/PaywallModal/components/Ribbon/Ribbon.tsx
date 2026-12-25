import React, { forwardRef } from 'react';
import cx from 'classnames';

import {
  Ribbon as KitRibbon,
  RibbonPrimaryTheme,
} from '@ui-kit/components/Ribbon';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { styles as s } from '../../PaywallModal.styles';

import { type PaywallModalRibbonProps } from './Ribbon.props';

const DISPLAY_NAME = 'PaywallModal.Ribbon';

type El = HTMLDivElement;

export const Ribbon = forwardRef<El, PaywallModalRibbonProps>((props, ref) => {
  const { className, ...rest } = props;

  const { setHasRibbon } = usePaywallModalContext(DISPLAY_NAME);

  useRegisteredPart(true, setHasRibbon);

  return (
    <KitRibbon
      {...rest}
      ref={ref}
      theme={RibbonPrimaryTheme}
      className={cx(s.ribbon, className)}
    />
  );
});

Ribbon.displayName = DISPLAY_NAME;
