import React, { forwardRef } from 'react';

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
 * Props of the row shown when no option is found: those of `Select.Empty`.
 * `ref`, `className` and the rest of the props go to the `div`
 * with `role="status"`.
 */
export type EmptyProps = SelectEmptyProps;

/**
 * Props of the row after the options while the next portion loads: those
 * of `Select.LoadingMore`. `ref`, `className` and the rest of the props go
 * to the `div`.
 */
export type LoadingMoreProps = SelectLoadingMoreProps;

export const Loading = forwardRef<HTMLDivElement, LoadingProps>(
  (props, ref) => <SelectLoading {...props} ref={ref} />
);

Loading.displayName = 'CheckboxesDropdown.Loading';

export const Empty = forwardRef<HTMLDivElement, EmptyProps>((props, ref) => (
  <SelectEmpty {...props} ref={ref} />
));

Empty.displayName = 'CheckboxesDropdown.Empty';

export const LoadingMore = forwardRef<HTMLDivElement, LoadingMoreProps>(
  (props, ref) => <SelectLoadingMore {...props} ref={ref} />
);

LoadingMore.displayName = 'CheckboxesDropdown.LoadingMore';
