import React from 'react';

import { type DataListTag } from './DataList.context';
import { type DataListTheme } from './DataList.themes';
import { type ItemProps } from './components/Item/Item.props';
import { type TermProps } from './components/Term/Term.props';
import { type ValueProps } from './components/Value/Value.props';

/**
 * CSS size. A number is treated as pixels, a string is used as is.
 */
export type DataListSize = number | string;

export interface DataListProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListTheme;
  /**
   * Root tag family.
   *
   * `div` renders plain `div`s (use it for forms),
   * `dl` renders `dl` / `dt` / `dd` (a list of terms and values, use it
   * for plain data output). In the `div` mode the `dl` / `dt` / `dd`
   * semantics is lost: terms and values have no roles.
   *
   * @default 'div'
   */
  as?: DataListTag;
  /**
   * Width of the term column, a number (or a numeric string) is treated
   * as pixels.
   *
   * @default '38%'
   */
  termWidth?: DataListSize;
}

export type DataListType = React.ForwardRefExoticComponent<
  DataListProps & React.RefAttributes<HTMLElement>
> & {
  /**
   * The same component, for the pure compound usage.
   */
  Root: DataListType;
  /**
   * Row of the list: `Term` + `Value`.
   */
  Item: React.ForwardRefExoticComponent<
    ItemProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Term (label) of the row.
   */
  Term: React.ForwardRefExoticComponent<
    TermProps & React.RefAttributes<HTMLElement>
  >;
  /**
   * Value of the row, put the control here.
   */
  Value: React.ForwardRefExoticComponent<
    ValueProps & React.RefAttributes<HTMLElement>
  >;
};
