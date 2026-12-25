import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalDescriptionProps } from './Description.props';

const DISPLAY_NAME = 'Modal.Description';

type El = HTMLDivElement;

export const Description = forwardRef<El, ModalDescriptionProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    useModalContext(DISPLAY_NAME);

    return (
      <CoreModal.Description
        {...rest}
        ref={ref}
        className={cx(s.description, className)}
      />
    );
  }
);

Description.displayName = DISPLAY_NAME;
