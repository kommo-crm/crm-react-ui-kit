import { createElement, forwardRef, useContext } from 'react';
import cx from 'classnames';

import { DataListRootContext } from '../../DataList.context';
import { getTag } from '../../DataList.utils';

import { type ValueProps } from './Value.props';

import s from './Value.module.css';

type El = HTMLElement;

export const Value = forwardRef<El, ValueProps>((props, ref) => {
  const { className = '', children, ...rest } = props;

  const { as } = useContext(DataListRootContext);

  return createElement(
    getTag(as, 'dd'),
    { ref, className: cx(s.value, className), ...rest },
    children
  );
});

Value.displayName = 'DataList.Value';
