import React, { createElement, forwardRef, useMemo } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import {
  DISPLAY_NAME,
  DataListRootContext,
  type DataListRootContextValue,
} from './DataList.context';
import { type DataListProps, type DataListType } from './DataList.props';
import { type DataListTheme } from './DataList.themes';
import { withTermWidth } from './DataList.utils';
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

  return (
    <DataListRootContext.Provider value={context}>
      {createElement(
        as,
        {
          ref,
          className: cx(s.datalist, themeClassName, className),
          style: withTermWidth(style, termWidth),
          ...rest,
        },
        children
      )}
    </DataListRootContext.Provider>
  );
});

DataListBase.displayName = DISPLAY_NAME;

/**
 * The only cast: the statics are attached below, and `Root` refers to the
 * component itself, which a plain type cannot express.
 */
export const DataList = DataListBase as unknown as DataListType;

DataList.Root = DataList;
DataList.Item = Item;
DataList.Term = Term;
DataList.Value = Value;
