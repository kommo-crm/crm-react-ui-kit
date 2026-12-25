import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalAsideContentProps } from './AsideContent.props';

const DISPLAY_NAME = 'Modal.AsideContent';

type El = HTMLDivElement;

export const AsideContent = forwardRef<El, ModalAsideContentProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    const { setHasAsideContent } = useModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasAsideContent);

    return <div {...rest} ref={ref} className={cx(s.aside, className)} />;
  }
);

AsideContent.displayName = DISPLAY_NAME;
