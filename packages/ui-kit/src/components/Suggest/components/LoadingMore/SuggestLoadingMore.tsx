import React, { forwardRef } from 'react';
import cx from 'classnames';

import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

import { LOADING_MORE_DISPLAY_NAME } from '../../Suggest.parts';

import { type LoadingMoreProps } from './LoadingMore.props';

import s from './SuggestLoadingMore.module.css';

type D = HTMLDivElement;

export const SuggestLoadingMore = forwardRef<D, LoadingMoreProps>(
  (props, ref) => {
    const {
      children = <Spinner theme={SpinnerPrimaryTheme} />,
      className,
      ...rest
    } = props;

    return (
      <div {...rest} ref={ref} className={cx(s.loading_more, className)}>
        {children}
      </div>
    );
  }
);

SuggestLoadingMore.displayName = LOADING_MORE_DISPLAY_NAME;
