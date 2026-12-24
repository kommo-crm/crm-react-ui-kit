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
  as: 'div',
});

export interface DataListItemContextValue {
  /**
   * Id for the control rendered inside `Value`.
   */
  id: string;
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
 * Returns the id and the flags of the closest `DataList.Item`.
 *
 * Use it to link a control with `DataList.Term` (`htmlFor`).
 */
export const useDataListItem = (): DataListItemContextValue => {
  const context = useContext(DataListItemContext);

  if (!context) {
    throw new Error('useDataListItem must be used within DataList.Item');
  }

  return context;
};
