import { useCallback, useRef, useState } from 'react';

import { type SearchProps } from './Search.props';

/**
 * Returns the query and its setter. The mode is chosen on mount: a `value`
 * other than `undefined` makes the query controlled, as React inputs do.
 */
export const useSearchQuery = (
  props: Pick<SearchProps, 'value' | 'defaultValue' | 'onChange'>
) => {
  const { value, defaultValue = '', onChange } = props;
  const { current: isControlled } = useRef(value !== undefined);
  const [ownQuery, setOwnQuery] = useState(defaultValue);

  const changeQuery = useCallback(
    (nextQuery: string) => {
      if (!isControlled) {
        setOwnQuery(nextQuery);
      }

      onChange?.(nextQuery);
    },
    [isControlled, onChange]
  );

  return { query: isControlled ? (value ?? '') : ownQuery, changeQuery };
};
