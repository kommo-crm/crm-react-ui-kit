import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalFooterProps } from './Footer.props';

const DISPLAY_NAME = 'Modal.Footer';

type El = HTMLDivElement;

export const Footer = forwardRef<El, ModalFooterProps>((props, ref) => {
  const { className, ...rest } = props;

  useModalContext(DISPLAY_NAME);

  return <div {...rest} ref={ref} className={cx(s.footer, className)} />;
});

Footer.displayName = DISPLAY_NAME;
