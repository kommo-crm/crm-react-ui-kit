import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useSideModalContext } from '../../SideModal.context';

import { styles as s } from '../../SideModal.styles';

import { type SideModalHeaderProps } from './Header.props';

const DISPLAY_NAME = 'SideModal.Header';

type El = HTMLDivElement;

export const Header = forwardRef<El, SideModalHeaderProps>((props, ref) => {
  const { className, ...rest } = props;

  useSideModalContext(DISPLAY_NAME);

  return <div {...rest} ref={ref} className={cx(s.header, className)} />;
});

Header.displayName = DISPLAY_NAME;
