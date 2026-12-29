import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

import { LOADING_MORE_DISPLAY_NAME } from '../../Suggest.parts';

import { type LoadingMoreProps } from './LoadingMore.props';
import { type SuggestLoadingMoreThemeType } from './LoadingMore.themes';

import s from './SuggestLoadingMore.module.css';

type D = HTMLDivElement;

export const SuggestLoadingMore = forwardRef<D, LoadingMoreProps>(
  (props, ref) => {
    const {
      theme,
      children = <Spinner theme={SpinnerPrimaryTheme} />,
      className,
      ...rest
    } = props;

    const themeClassName =
      useThemeClassName<SuggestLoadingMoreThemeType>(theme);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx(s.loading_more, themeClassName, className)}
      >
        {children}
      </div>
    );
  }
);

SuggestLoadingMore.displayName = LOADING_MORE_DISPLAY_NAME;
