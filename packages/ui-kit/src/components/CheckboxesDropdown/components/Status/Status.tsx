import React, { forwardRef } from 'react';

import { SelectStatusTheme } from '@ui-kit/components/Select/components/Status';
import { SelectEmpty } from '@ui-kit/components/Select/components/Empty';
import { SelectLoading } from '@ui-kit/components/Select/components/Loading';
import { SelectLoadingMore } from '@ui-kit/components/Select/components/LoadingMore';
import { type SelectEmptyProps } from '@ui-kit/components/Select/components/Empty/Empty.props';
import { type SelectLoadingProps } from '@ui-kit/components/Select/components/Loading/Loading.props';
import { type SelectLoadingMoreProps } from '@ui-kit/components/Select/components/LoadingMore/LoadingMore.props';

/**
 * Props of the part in place of the options while they load: those
 * of `Select.Loading`. `ref`, `className` and the rest of the props go
 * to the `div`.
 */
export type LoadingProps = SelectLoadingProps;

/**
 * Props of the row shown when no option is found: those of `Select.Empty`
 * without the theme, which the dropdown sets. `ref`, `className` and
 * the rest of the props go to the `div` with `role="status"`.
 */
export type EmptyProps = Omit<SelectEmptyProps, 'theme'>;

/**
 * Props of the row after the options while the next portion loads: those
 * of `Select.LoadingMore` without the theme. `ref`, `className` and
 * the rest of the props go to the `div`.
 */
export type LoadingMoreProps = Omit<SelectLoadingMoreProps, 'theme'>;

export const Loading = forwardRef<HTMLDivElement, LoadingProps>(
  (props, ref) => <SelectLoading {...props} ref={ref} />
);

Loading.displayName = 'CheckboxesDropdown.Loading';

export const Empty = forwardRef<HTMLDivElement, EmptyProps>((props, ref) => (
  <SelectEmpty {...props} ref={ref} theme={SelectStatusTheme} />
));

Empty.displayName = 'CheckboxesDropdown.Empty';

export const LoadingMore = forwardRef<HTMLDivElement, LoadingMoreProps>(
  (props, ref) => (
    <SelectLoadingMore {...props} ref={ref} theme={SelectStatusTheme} />
  )
);

LoadingMore.displayName = 'CheckboxesDropdown.LoadingMore';
