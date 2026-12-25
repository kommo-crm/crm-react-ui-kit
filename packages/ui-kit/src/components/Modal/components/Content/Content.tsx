import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalContentProps } from './Content.props';

const DISPLAY_NAME = 'Modal.Content';

type El = HTMLDivElement;

export const Content = forwardRef<El, ModalContentProps>((props, ref) => {
  const { className, ...rest } = props;

  useModalContext(DISPLAY_NAME);

  return <div {...rest} ref={ref} className={cx(s.content, className)} />;
});

Content.displayName = DISPLAY_NAME;
