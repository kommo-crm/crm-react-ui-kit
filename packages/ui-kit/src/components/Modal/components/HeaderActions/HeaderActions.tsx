import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalHeaderActionsProps } from './HeaderActions.props';

const DISPLAY_NAME = 'Modal.HeaderActions';

type El = HTMLDivElement;

export const HeaderActions = forwardRef<El, ModalHeaderActionsProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    const { setHasHeaderActions } = useModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasHeaderActions);

    return (
      <div {...rest} ref={ref} className={cx(s.header_actions, className)} />
    );
  }
);

HeaderActions.displayName = DISPLAY_NAME;
