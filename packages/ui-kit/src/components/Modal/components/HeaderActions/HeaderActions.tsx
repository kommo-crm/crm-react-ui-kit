import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalHeaderActionsProps } from './HeaderActions.props';

const DISPLAY_NAME = 'Modal.HeaderActions';

type El = HTMLDivElement;

export const HeaderActions = forwardRef<El, ModalHeaderActionsProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    useModalContext(DISPLAY_NAME);

    return (
      <div {...rest} ref={ref} className={cx(s.header_actions, className)} />
    );
  }
);

HeaderActions.displayName = DISPLAY_NAME;
