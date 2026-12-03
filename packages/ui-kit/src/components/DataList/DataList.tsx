import React, { forwardRef, useMemo } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import {
  DISPLAY_NAME,
  DataListRootContext,
  type DataListRootContextValue,
} from './DataList.context';
import { type DataListProps, type DataListType } from './DataList.props';
import { type DataListTheme } from './DataList.themes';
import { withTermWidth, type PolymorphicTag } from './DataList.utils';
import { Item } from './components/Item/Item';
import { Term } from './components/Term/Term';
import { Value } from './components/Value/Value';

import s from './DataList.module.css';

type El = HTMLElement;

const DataListBase = forwardRef<El, DataListProps>((props, ref) => {
  const {
    className = '',
    style,
    theme,
    as = 'div',
    termWidth,
    children,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<DataListTheme>(theme);

  const context = useMemo<DataListRootContextValue>(() => ({ as }), [as]);

  const Tag = as as unknown as PolymorphicTag;

  return (
    <DataListRootContext.Provider value={context}>
      <Tag
        ref={ref}
        className={cx(s.datalist, themeClassName, className)}
        style={withTermWidth(style, termWidth)}
        {...rest}
      >
        {children}
      </Tag>
    </DataListRootContext.Provider>
  );
});

DataListBase.displayName = DISPLAY_NAME;

export const DataList = DataListBase as unknown as DataListType;

DataList.Root = DataList;
DataList.Item = Item;
DataList.Term = Term;
DataList.Value = Value;
