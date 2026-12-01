import React from 'react';

import { type DataListSize } from '../../DataList.props';

type NativeAttributes = Omit<
  React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>,
  'title'
>;

export interface TermProps extends NativeAttributes {
  /**
   * Renders the text as `<label htmlFor={htmlFor}>`.
   * Use `useDataListItem().id` to link the term with a control.
   */
  htmlFor?: string;
  /**
   * Native tooltip with the full text, shown when the term is cut.
   * Defaults to `children` when it is a string.
   */
  title?: string;
  /**
   * Overrides `termWidth` of the list. Breaks the alignment of the columns.
   */
  width?: DataListSize;
  /**
   * Overrides `termMinWidth` of the list.
   */
  minWidth?: DataListSize;
  /**
   * Overrides `termMaxWidth` of the list.
   */
  maxWidth?: DataListSize;
}
