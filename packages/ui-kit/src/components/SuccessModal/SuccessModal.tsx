import React, { forwardRef } from 'react';
import cx from 'classnames';

import SuccessCheckIcon from '@ui-kit/icons/successCheck.svg';

import {
  Modal,
  type ModalContentProps,
  type ModalFooterActionsProps,
} from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';

import { type SuccessModalRootProps } from './SuccessModal.props';

import s from './SuccessModal.module.css';

const DISPLAY_NAME = 'SuccessModal';

const Root = (props: SuccessModalRootProps) => {
  return <Modal.Root {...props} />;
};

Root.displayName = `${DISPLAY_NAME}.Root`;

const Content = forwardRef<HTMLDivElement, ModalContentProps>((props, ref) => {
  const { className, children, ...rest } = props;

  return (
    <Modal.Content {...rest} ref={ref} className={cx(s.content, className)}>
      <SuccessCheckIcon className={s.icon} aria-hidden />
      {children}
    </Modal.Content>
  );
});

Content.displayName = `${DISPLAY_NAME}.Content`;

const FooterActions = forwardRef<HTMLDivElement, ModalFooterActionsProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    return (
      <Modal.FooterActions
        {...rest}
        ref={ref}
        className={cx(s.footer_actions, className)}
      />
    );
  }
);

FooterActions.displayName = `${DISPLAY_NAME}.FooterActions`;

/**
 * Tells that an action is done.
 */
export const SuccessModal = {
  Root,
  Dialog: createPartAlias(Modal.Dialog, `${DISPLAY_NAME}.Dialog`),
  Header: createPartAlias(Modal.Header, `${DISPLAY_NAME}.Header`),
  HeaderTitle: createPartAlias(
    Modal.HeaderTitle,
    `${DISPLAY_NAME}.HeaderTitle`
  ),
  CloseCrossButton: createPartAlias(
    Modal.CloseCrossButton,
    `${DISPLAY_NAME}.CloseCrossButton`
  ),
  Description: createPartAlias(
    Modal.Description,
    `${DISPLAY_NAME}.Description`
  ),
  Content,
  Footer: createPartAlias(Modal.Footer, `${DISPLAY_NAME}.Footer`),
  FooterActions,
};
