import { type ReactElement } from 'react';

interface SuggestItemBase {
  /**
   * Value of the option, unique in the list.
   */
  value: string | number;
}

export interface StringSuggestItem extends SuggestItemBase {
  /**
   * Text of the option in the list.
   */
  option: string;
  /**
   * Text of the option in the field and in the native tooltip.
   * Defaults to `option`.
   */
  title?: string;
}

export interface ReactElementSuggestItem extends SuggestItemBase {
  /**
   * Content of the option in the list.
   */
  option: ReactElement;
  /**
   * Text of the option in the field and in the native tooltip. Required:
   * an element has no text to show in the field.
   */
  title: string;
}

export type SuggestItem = StringSuggestItem | ReactElementSuggestItem;

/**
 * Creates the check of the options for a query: gets the trimmed query on
 * each change and returns whether an option matches it.
 */
export type SuggestFilter = (query: string) => (item: SuggestItem) => boolean;

/**
 * Native element of the field.
 */
export type SuggestFieldElement = HTMLInputElement | HTMLTextAreaElement;
