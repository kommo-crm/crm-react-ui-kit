import React, { forwardRef, useLayoutEffect } from 'react';
import cx from 'classnames';

import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

import { LOADING_DISPLAY_NAME } from '../../Select.parts';

import { useSelectListContext } from '../Content/Content.context';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { SelectLoadingProps } from './Loading.props';

import s from './SelectLoading.module.css';

/**
 * While mounted, hides the options and takes their place. The arrows
 * and Enter find no options, the list box is marked busy.
 */
export const SelectLoading = forwardRef<HTMLDivElement, SelectLoadingProps>(
  (props, ref) => {
    const { children, className, ...rest } = props;

    useContentPart(LOADING_DISPLAY_NAME);

    const { registerStatus } = useSelectListContext(LOADING_DISPLAY_NAME);

    useLayoutEffect(() => registerStatus('loading'), [registerStatus]);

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
