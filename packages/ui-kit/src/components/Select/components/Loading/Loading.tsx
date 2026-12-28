import React, { forwardRef, useContext, useLayoutEffect } from 'react';
import cx from 'classnames';

import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

import { LOADING_DISPLAY_NAME } from '../../Select.parts';

import { SelectSearchStateContext } from '../Content/Content.context';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { SelectLoadingProps } from './Loading.props';

import s from './SelectLoading.module.css';

/**
 * While shown, hides the options and takes their place. The arrows
 * and Enter find no options, the list box is marked busy. It is shown
 * with `isLoading` and while the query of `Select.Search` waits
 * for `searchDelay`: the options in the list are not of this query.
 */
export const SelectLoading = forwardRef<HTMLDivElement, SelectLoadingProps>(
  (props, ref) => {
    const { isLoading, children, className, ...rest } = props;

    const { registerStatus } = useContentPart(LOADING_DISPLAY_NAME);

    const searchState = useContext(SelectSearchStateContext);

    const isShown = isLoading || Boolean(searchState?.isPending);

    useLayoutEffect(() => {
      return isShown ? registerStatus('loading') : undefined;
    }, [isShown, registerStatus]);

    if (!isShown) {
      return null;
    }

    return (
      <div ref={ref} className={cx(s.loading, className)} {...rest}>
        {children === undefined ? (
          <Spinner theme={SpinnerPrimaryTheme} />
        ) : (
          children
        )}
      </div>
    );
  }
);

SelectLoading.displayName = LOADING_DISPLAY_NAME;
