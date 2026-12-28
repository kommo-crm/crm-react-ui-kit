import React, { forwardRef } from 'react';
import cx from 'classnames';

import {
  Modal,
  type ModalFooterActionsProps,
  type ModalHeaderProps,
} from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';

import { type ErrorModalRootProps } from './ErrorModal.props';

import s from './ErrorModal.module.css';

const DISPLAY_NAME = 'ErrorModal';

const Root = (props: ErrorModalRootProps) => {
  return <Modal.Root {...props} />;
};

Root.displayName = `${DISPLAY_NAME}.Root`;

const Header = forwardRef<HTMLDivElement, ModalHeaderProps>((props, ref) => {
  const { className, ...rest } = props;

  return (
    <Modal.Header {...rest} ref={ref} className={cx(s.header, className)} />
  );
});

Header.displayName = `${DISPLAY_NAME}.Header`;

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
 * Shows an error that interrupted an action.
 */
export const ErrorModal = {
  Root,
  Dialog: createPartAlias(Modal.Dialog, `${DISPLAY_NAME}.Dialog`, {
    /**
     * Makes a screen reader read the text out right away.
     */
    role: 'alertdialog',
  }),
  Header,
  HeaderTitle: createPartAlias(
    Modal.HeaderTitle,
    `${DISPLAY_NAME}.HeaderTitle`
  ),
  CloseCrossButton: createPartAlias(
    Modal.CloseCrossButton,
    `${DISPLAY_NAME}.CloseCrossButton`
  ),
  Footer: createPartAlias(Modal.Footer, `${DISPLAY_NAME}.Footer`),
  FooterActions,
};
