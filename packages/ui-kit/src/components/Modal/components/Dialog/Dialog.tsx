import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalDialogProps } from './Dialog.props';

const DISPLAY_NAME = 'Modal.Dialog';

type El = HTMLDivElement;

export const Dialog = forwardRef<El, ModalDialogProps>((props, ref) => {
  const { className, ...rest } = props;

  useModalContext(DISPLAY_NAME);

  return (
    <BaseModal.Dialog {...rest} ref={ref} className={cx(s.dialog, className)} />
  );
});

Dialog.displayName = DISPLAY_NAME;
