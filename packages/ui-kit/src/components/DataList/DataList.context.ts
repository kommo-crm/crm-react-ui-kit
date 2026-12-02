import { createContext, useContext } from 'react';

export const DISPLAY_NAME = 'DataList';

export type DataListTag = 'dl' | 'div';

export interface DataListRootContextValue {
  /**
   * Tag family used by `Term` / `Value`.
   */
  as: DataListTag;
  /**
   * Default of `shouldShowErrorTooltip` for the items.
   */
  shouldShowErrorTooltip: boolean;
}

export const DataListRootContext = createContext<DataListRootContextValue>({
  as: 'dl',
  shouldShowErrorTooltip: false,
});

export interface DataListItemContextValue {
  /**
   * Id for the control rendered inside `Value`.
   */
  id: string;
  /**
   * Id of the `Hint` container.
   *
   * Pass it to the control as `aria-describedby`.
   */
  hintId: string;
  /**
   * Id of the invalid tooltip.
   *
   * Pass it to the control as `aria-errormessage`.
   */
  errorId: string;
  /**
   * Is the item disabled.
   */
  isDisabled: boolean;
  /**
   * Is the item invalid.
   */
  isInvalid: boolean;
  /**
   * Error text of the item. Shown in the tooltip next to the control
   * when the item is invalid.
   */
  invalidDescription?: string;
  /**
   * Is the error tooltip shown for the invalid item.
   */
  shouldShowErrorTooltip: boolean;
}

export const DataListItemContext =
  createContext<DataListItemContextValue | null>(null);

/**
 * Returns the ids, flags and `invalidDescription` of the closest `DataList.Item`.
 *
 * Use it to link a control with `DataList.Term` (`htmlFor`) and
 * `DataList.Hint` (`aria-describedby`).
 */
export const useDataListItem = (): DataListItemContextValue => {
  const context = useContext(DataListItemContext);

  if (!context) {
    throw new Error('useDataListItem must be used within DataList.Item');
  }

  return context;
};
