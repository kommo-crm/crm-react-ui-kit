import React, { forwardRef } from 'react';
import cx from 'classnames';

import { Ribbon as KitRibbon } from '@ui-kit/components/Ribbon';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalRibbonProps } from './Ribbon.props';
import { type PaywallModalRibbonThemeType } from './Ribbon.themes';

import s from './PaywallModalRibbon.module.css';

const DISPLAY_NAME = 'PaywallModal.Ribbon';

type El = HTMLDivElement;

export const Ribbon = forwardRef<El, PaywallModalRibbonProps>((props, ref) => {
  const { theme, className, children, ...rest } = props;

  /**
   * `Ribbon` gives its theme only to the element inside of the root.
   */
  const themeClassName = useThemeClassName<PaywallModalRibbonThemeType>(theme);

  const { setHasRibbon } = usePaywallModalContext(DISPLAY_NAME);

  useRegisteredPart(true, setHasRibbon);

  return (
    <KitRibbon
      {...rest}
      ref={ref}
      label={children}
      theme={theme}
      className={cx(s.ribbon, themeClassName, className)}
    />
  );
});

Ribbon.displayName = DISPLAY_NAME;
