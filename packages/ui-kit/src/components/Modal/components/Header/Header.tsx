import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalHeaderProps } from './Header.props';

const DISPLAY_NAME = 'Modal.Header';

type El = HTMLDivElement;

export const Header = forwardRef<El, ModalHeaderProps>((props, ref) => {
  const { className, ...rest } = props;

  const { hasCloseCrossButton } = useModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        s.header,
        { [s.header_with_close_cross_button]: hasCloseCrossButton },
        className
      )}
    />
  );
});

Header.displayName = DISPLAY_NAME;
