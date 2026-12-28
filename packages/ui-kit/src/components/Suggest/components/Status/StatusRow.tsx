import React, { type ComponentPropsWithoutRef, forwardRef } from 'react';
import cx from 'classnames';

import s from './SuggestStatus.module.css';

type D = HTMLDivElement;

interface StatusRowProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Flag, the row has the color of an error.
   */
  isError?: boolean;
}

/**
 * Row of the list with a text in place of the options.
 */
export const StatusRow = forwardRef<D, StatusRowProps>((props, ref) => {
  const { isError = false, className, children, ...rest } = props;

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(s.row, { [s.error]: isError }, className)}
    >
      <span className={s.text}>{children}</span>
    </div>
  );
});

StatusRow.displayName = 'Suggest.StatusRow';
