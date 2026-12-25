import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalFooterActionsProps } from './FooterActions.props';

const DISPLAY_NAME = 'Modal.FooterActions';

type El = HTMLDivElement;

export const FooterActions = forwardRef<El, ModalFooterActionsProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    useModalContext(DISPLAY_NAME);

    return (
      <div {...rest} ref={ref} className={cx(s.footer_actions, className)} />
    );
  }
);

FooterActions.displayName = DISPLAY_NAME;
