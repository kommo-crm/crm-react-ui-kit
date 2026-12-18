import React, { forwardRef } from 'react';

import {
  DropdownListFooter,
  isRendered,
} from '@ui-kit/components/DropdownList';

import { FOOTER_DISPLAY_NAME } from '../../Select.parts';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { FooterProps } from './Footer.props';

export const Footer = forwardRef<HTMLDivElement, FooterProps>((props, ref) => {
  const { children, ...rest } = props;

  useContentPart(FOOTER_DISPLAY_NAME);

  if (!isRendered(children)) {
    return null;
  }

  return (
    <DropdownListFooter ref={ref} {...rest}>
      {children}
    </DropdownListFooter>
  );
});

Footer.displayName = FOOTER_DISPLAY_NAME;
