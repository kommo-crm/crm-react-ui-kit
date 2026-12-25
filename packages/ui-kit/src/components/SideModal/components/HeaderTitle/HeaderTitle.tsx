import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useSideModalContext } from '../../SideModal.context';

import { styles as s } from '../../SideModal.styles';

import { type SideModalHeaderTitleProps } from './HeaderTitle.props';

const DISPLAY_NAME = 'SideModal.HeaderTitle';

type El = HTMLHeadingElement;

export const HeaderTitle = forwardRef<El, SideModalHeaderTitleProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    useSideModalContext(DISPLAY_NAME);

    return (
      <CoreModal.Title {...rest} ref={ref} className={cx(s.title, className)} />
    );
  }
);

HeaderTitle.displayName = DISPLAY_NAME;
