import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useSideModalContext } from '../../SideModal.context';

import { styles as s } from '../../SideModal.styles';

import { type SideModalFooterProps } from './Footer.props';

const DISPLAY_NAME = 'SideModal.Footer';

type El = HTMLDivElement;

export const Footer = forwardRef<El, SideModalFooterProps>((props, ref) => {
  const { className, ...rest } = props;

  useSideModalContext(DISPLAY_NAME);

  return <div {...rest} ref={ref} className={cx(s.footer, className)} />;
});

Footer.displayName = DISPLAY_NAME;
