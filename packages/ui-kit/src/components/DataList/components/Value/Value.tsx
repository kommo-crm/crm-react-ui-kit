import React, { forwardRef, useContext } from 'react';
import cx from 'classnames';

import { DataListRootContext } from '../../DataList.context';
import { type PolymorphicTag } from '../../DataList.utils';

import { type ValueProps } from './Value.props';

import s from './Value.module.css';

type El = HTMLElement;

export const Value = forwardRef<El, ValueProps>((props, ref) => {
  const { className = '', children, ...rest } = props;

  const { as } = useContext(DataListRootContext);

  const Tag = (as === 'dl' ? 'dd' : 'div') as unknown as PolymorphicTag;

  return (
    <Tag ref={ref} className={cx(s.value, className)} {...rest}>
      {children}
    </Tag>
  );
});

Value.displayName = 'DataList.Value';
