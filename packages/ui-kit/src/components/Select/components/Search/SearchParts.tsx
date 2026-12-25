import React, { forwardRef } from 'react';

import {
  Search,
  type SearchClearProps,
  type SearchIconProps,
  type SearchInputProps,
} from '@ui-kit/components/Search';

export const SearchIcon = forwardRef<HTMLSpanElement, SearchIconProps>(
  (props, ref) => <Search.Icon {...props} ref={ref} />
);

SearchIcon.displayName = 'Select.SearchIcon';

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (props, ref) => <Search.Input {...props} ref={ref} />
);

SearchInput.displayName = 'Select.SearchInput';

export const SearchClear = forwardRef<HTMLButtonElement, SearchClearProps>(
  (props, ref) => <Search.Clear {...props} ref={ref} />
);

SearchClear.displayName = 'Select.SearchClear';
