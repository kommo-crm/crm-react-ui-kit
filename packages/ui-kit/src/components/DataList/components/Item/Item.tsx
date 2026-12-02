import React, { forwardRef, useId, useMemo } from 'react';
import cx from 'classnames';

import {
  DataListItemContext,
  type DataListItemContextValue,
} from '../../DataList.context';

import { type ItemProps } from './Item.props';

import s from './Item.module.css';

type El = HTMLDivElement;

export const Item = forwardRef<El, ItemProps>((props, ref) => {
  const {
    className = '',
    align = 'start',
    isDisabled = false,
    isInvalid = false,
    invalidDescription,
    children,
    ...rest
  } = props;

  const reactId = useId();

  const context = useMemo<DataListItemContextValue>(
    () => ({
      id: `${reactId}-control`,
      hintId: `${reactId}-hint`,
      errorId: `${reactId}-error`,
      isDisabled,
      isInvalid,
      invalidDescription,
    }),
    [reactId, isDisabled, isInvalid, invalidDescription]
  );

  return (
    <DataListItemContext.Provider value={context}>
      <div
        ref={ref}
        className={cx(
          s.item,
          { [s.item_align_center]: align === 'center' },
          { [s.item_disabled]: isDisabled },
          className
        )}
        {...rest}
      >
        {children}
      </div>
    </DataListItemContext.Provider>
  );
});

Item.displayName = 'DataList.Item';
