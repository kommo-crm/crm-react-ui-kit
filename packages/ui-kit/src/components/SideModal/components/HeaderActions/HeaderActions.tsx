import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useSideModalContext } from '../../SideModal.context';

import { styles as s } from '../../SideModal.styles';

import { type SideModalHeaderActionsProps } from './HeaderActions.props';

const DISPLAY_NAME = 'SideModal.HeaderActions';

type El = HTMLDivElement;

export const HeaderActions = forwardRef<El, SideModalHeaderActionsProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    useSideModalContext(DISPLAY_NAME);

    return (
      <div {...rest} ref={ref} className={cx(s.header_actions, className)} />
    );
  }
);

HeaderActions.displayName = DISPLAY_NAME;
