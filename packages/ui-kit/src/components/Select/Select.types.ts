import { ReactElement } from 'react';

interface SelectItemBase {
  /**
   * Value of the element.
   */
  value: number | string;
}

export interface StringSelectItem extends SelectItemBase {
  /**
   * Visual label shown in the list and in the trigger when the item is selected.
   */
  option: string;
  /**
   * Native tooltip text shown on hover.
   * Defaults to `option` when omitted.
   */
  title?: string;
}

export interface ReactElementSelectItem extends SelectItemBase {
  /**
   * Visual label shown in the list and in the trigger when the item is selected.
   */
  option: ReactElement;
  /**
   * Native tooltip text shown on hover.
   * Required because `option` is not a string and cannot be used as a fallback.
   */
  title: string;
}

export type SelectItem = StringSelectItem | ReactElementSelectItem;

/**
 * Creates the check of the options for a query: gets the trimmed query on
 * each change and returns whether an option matches it.
 */
export type SelectFilter = (query: string) => (item: SelectItem) => boolean;

/**
 * Resolves the tooltip text for a `SelectItem`. Uses the explicit `title` when
 * provided, otherwise falls back to `option` if it is a string.
 */
export const getSelectItemTitle = (item: SelectItem): string | undefined => {
  if (item.title) {
    return item.title;
  }

  if (typeof item.option === 'string') {
    return item.option;
  }

  return undefined;
};
