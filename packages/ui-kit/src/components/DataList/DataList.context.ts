import { createContext, useContext } from 'react';

export const DISPLAY_NAME = 'DataList';

export type DataListTag = 'dl' | 'div';

export interface DataListRootContextValue {
  /**
   * Tag family used by `Term` / `Value`.
   */
  as: DataListTag;
}

export const DataListRootContext = createContext<DataListRootContextValue>({
  as: 'dl',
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
   * Is the item disabled.
   */
  isDisabled: boolean;
  /**
   * Is the item invalid.
   */
  isInvalid: boolean;
}

export const DataListItemContext =
  createContext<DataListItemContextValue | null>(null);

/**
 * Returns `{ id, hintId, isDisabled, isInvalid }` of the closest `DataList.Item`.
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
