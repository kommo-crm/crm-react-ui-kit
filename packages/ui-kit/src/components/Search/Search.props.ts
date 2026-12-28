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

/**
 * Props of the search of a component that finds its own options. With
 * `onSearch` the consumer has to pass `filter`, a function or `null`:
 * the options found elsewhere would otherwise be filtered again by the kit.
 */
export type SearchFilterProps<Filter> = {
  /**
   * Pause after the last change of the query before `onSearch`,
   * in milliseconds. Without it `onSearch` is called on each change.
   * It does not delay `filter`.
   */
  searchDelay?: number;
} & (
  | {
      /**
       * Callback with the trimmed query, e.g. to load the options found
       * on a server.
       */
      onSearch: (query: string) => void;
      /**
       * Check of the options for a query; `null` – the kit shows
       * the options as they are. Required with `onSearch`.
       */
      filter: Filter | null;
    }
  | {
      /**
       * Callback with the trimmed query, e.g. to load the options found
       * on a server.
       */
      onSearch?: undefined;
      /**
       * Check of the options for a query; `null` – the kit shows
       * the options as they are. Without it the kit uses its own search.
       */
      filter?: Filter | null;
    }
);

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
