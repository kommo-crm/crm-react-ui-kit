import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalImageProps } from './Image.props';
import { type PaywallModalImageThemeType } from './Image.themes';

import s from './PaywallModalImage.module.css';

const DISPLAY_NAME = 'PaywallModal.Image';

type El = HTMLDivElement;

export const Image = forwardRef<El, PaywallModalImageProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<PaywallModalImageThemeType>(theme);

  const { setHasImage } = usePaywallModalContext(DISPLAY_NAME);

  useRegisteredPart(true, setHasImage);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(s.image, themeClassName, className)}
    />
  );
});

Image.displayName = DISPLAY_NAME;
