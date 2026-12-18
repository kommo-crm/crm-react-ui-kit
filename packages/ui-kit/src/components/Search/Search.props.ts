import type React from 'react';

import { type SearchThemeType } from './Search.themes';

export interface SearchProps
  extends Omit<
    React.ComponentPropsWithoutRef<'div'>,
    'onChange' | 'defaultValue' | 'children'
  > {
  /**
   * Object with CSS theme properties.
   */
  theme: SearchThemeType;
  /**
   * Query when it is stored by the parent (controlled mode).
   */
  value?: string;
  /**
   * Query on the first render when the field stores it itself
   * (uncontrolled mode).
   * @default ''
   */
  defaultValue?: string;
  /**
   * Called when the query changes: on typing and on a click
   * on the clear button.
   */
  onChange?: (value: string) => void;
  /**
   * Parts of the field: `Search.Icon`, `Search.Input`, `Search.Clear`.
   */
  children: React.ReactNode;
  /**
   * Ref that gets the native input of `Search.Input`, for the component
   * that renders the field and moves the focus into it.
   */
  inputRef?: React.RefObject<HTMLInputElement>;
  /**
   * Role and ARIA attributes of the native input that the component
   * rendering the field sets, e.g. those of a combobox. They replace
   * the same attributes of `Search.Input`.
   */
  inputAriaProps?: SearchInputAriaProps;
}

export type SearchInputAriaProps = React.AriaAttributes & {
  /**
   * Role of the native input.
   */
  role?: React.AriaRole;
};

export interface SearchContextProps {
  /**
   * Current query.
   */
  query: string;
  /**
   * Sets a new query and calls `onChange`.
   */
  changeQuery: (value: string) => void;
  /**
   * Ref of the native input of `Search.Input`; null – no input is rendered.
   */
  inputRef: React.RefObject<HTMLInputElement>;
  /**
   * Role and ARIA attributes for the native input; undefined – none.
   */
  inputAriaProps?: SearchInputAriaProps;
}
