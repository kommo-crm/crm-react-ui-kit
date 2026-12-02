import React from 'react';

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
}
