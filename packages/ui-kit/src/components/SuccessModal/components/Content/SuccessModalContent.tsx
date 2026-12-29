import React, { forwardRef } from 'react';

import SuccessCheckIcon from '@ui-kit/icons/successCheck.svg';

import { Modal } from '@ui-kit/components/Modal';

import { type SuccessModalContentProps } from './Content.props';

import s from './SuccessModalContent.module.css';

const DISPLAY_NAME = 'SuccessModal.Content';

type El = HTMLDivElement;

export const Content = forwardRef<El, SuccessModalContentProps>(
  (props, ref) => {
    const { children, ...rest } = props;

    return (
      <Modal.Content {...rest} ref={ref}>
        <SuccessCheckIcon className={s.icon} aria-hidden />
        {children}
      </Modal.Content>
    );
  }
);

Content.displayName = DISPLAY_NAME;
