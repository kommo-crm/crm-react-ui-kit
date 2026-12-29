import React, { forwardRef, useLayoutEffect } from 'react';
import cx from 'classnames';

import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { LOADING_MORE_DISPLAY_NAME } from '../../Select.parts';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { useSelectOptionsContext } from '../OptionList/OptionList.context';

import { SelectLoadingMoreProps } from './LoadingMore.props';

import { type SelectLoadingMoreThemeType } from './LoadingMore.theme';

import s from './SelectLoadingMore.module.css';

/**
 * Row after the options while the next portion loads. While it is mounted,
 * the options part does not call `onLoadMore`.
 */
export const SelectLoadingMore = forwardRef<
  HTMLDivElement,
  SelectLoadingMoreProps
>((props, ref) => {
  const { theme, children, className, ...rest } = props;

  useContentPart(LOADING_MORE_DISPLAY_NAME);

  const { registerLoadingMore } = useSelectOptionsContext(
    LOADING_MORE_DISPLAY_NAME
  );

  const themeClassName = useThemeClassName<SelectLoadingMoreThemeType>(theme);

  useLayoutEffect(() => registerLoadingMore(), [registerLoadingMore]);

  return (
    <div
      ref={ref}
      className={cx(s.loading_more, themeClassName, className)}
      {...rest}
    >
      {children === undefined ? (
        <Spinner theme={SpinnerPrimaryTheme} />
      ) : (
        children
      )}
    </div>
  );
});

SelectLoadingMore.displayName = LOADING_MORE_DISPLAY_NAME;
