import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalSubheadingProps } from './Subheading.props';

const DISPLAY_NAME = 'Modal.Subheading';

type El = HTMLDivElement;

export const Subheading = forwardRef<El, ModalSubheadingProps>((props, ref) => {
  const { className, ...rest } = props;

  const { hasHeaderActions } = useModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        s.subheading,
        { [s.subheading_under_actions]: hasHeaderActions },
        className
      )}
    />
  );
});

Subheading.displayName = DISPLAY_NAME;
