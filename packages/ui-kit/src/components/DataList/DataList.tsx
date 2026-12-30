import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { type DataListRootProps } from './DataList.props';
import { Hint } from './components/Hint';
import { Item } from './components/Item';
import { Term } from './components/Term';
import { Value } from './components/Value';

import s from './DataList.module.css';

type El = HTMLDListElement;

const DISPLAY_NAME = 'DataList';

const DataList = forwardRef<El, DataListRootProps>((props, ref) => {
  const { className, asChild = false, children, ...rest } = props;

  const Component = asChild ? Slot : 'dl';

  return (
    <Component ref={ref} className={cx(s.data_list, className)} {...rest}>
      {children}
    </Component>
  );
});

DataList.displayName = DISPLAY_NAME;

const DataListRoot = Object.assign(DataList, {
  Root: DataList,
  Item,
  Term,
  Value,
  Hint,
});

export { DataListRoot as DataList };
