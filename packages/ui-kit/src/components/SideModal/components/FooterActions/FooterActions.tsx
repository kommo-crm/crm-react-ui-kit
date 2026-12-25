import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useSideModalContext } from '../../SideModal.context';

import { styles as s } from '../../SideModal.styles';

import { type SideModalFooterActionsProps } from './FooterActions.props';

const DISPLAY_NAME = 'SideModal.FooterActions';

type El = HTMLDivElement;

export const FooterActions = forwardRef<El, SideModalFooterActionsProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    useSideModalContext(DISPLAY_NAME);

    return (
      <div {...rest} ref={ref} className={cx(s.footer_actions, className)} />
    );
  }
);

FooterActions.displayName = DISPLAY_NAME;
