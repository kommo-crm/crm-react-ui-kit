import { useCallback, useRef, useState } from 'react';

import { type SearchProps } from './Search.props';

export const useSearchQuery = (
  props: Pick<SearchProps, 'value' | 'defaultValue' | 'onChange'>,
  hasValue: boolean
) => {
  const { value, defaultValue = '', onChange } = props;
  const { current: isControlled } = useRef(hasValue);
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
