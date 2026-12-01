import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useDataListItem } from '../../DataList.context';

import { type HintProps } from './Hint.props';

import s from './Hint.module.css';

type El = HTMLDivElement;

export const Hint = forwardRef<El, HintProps>((props, ref) => {
  const { className = '', children, ...rest } = props;

  const { hintId, isInvalid } = useDataListItem();

  return (
    <div
      ref={ref}
      id={hintId}
      aria-live="polite"
      className={cx(s.hint, { [s.hint_invalid]: isInvalid }, className)}
      {...rest}
    >
      {children}
    </div>
  );
});

Hint.displayName = 'DataList.Hint';
