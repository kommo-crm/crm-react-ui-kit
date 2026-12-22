import React, { forwardRef } from 'react';

import {
  Search as KitSearch,
  SearchPrimaryTheme,
  type SearchClearProps,
  type SearchIconProps,
  type SearchInputProps,
} from '@ui-kit/components/Search';
import { SelectSearch } from '@ui-kit/components/Select/components/Search';
import { type SelectSearchProps } from '@ui-kit/components/Select/components/Search/Search.props';

/**
 * Props of the search field: those of `Select.Search` without the theme,
 * which the dropdown sets. `ref`, `className` and the rest of the props go
 * to the root `div` of the field.
 */
export type SearchProps = Omit<SelectSearchProps, 'theme'>;

export const Search = forwardRef<HTMLDivElement, SearchProps>((props, ref) => (
  <SelectSearch {...props} ref={ref} theme={SearchPrimaryTheme} />
));

Search.displayName = 'CheckboxesDropdown.Search';

export const SearchIcon = forwardRef<HTMLSpanElement, SearchIconProps>(
  (props, ref) => <KitSearch.Icon {...props} ref={ref} />
);

SearchIcon.displayName = 'CheckboxesDropdown.SearchIcon';

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (props, ref) => <KitSearch.Input {...props} ref={ref} />
);

SearchInput.displayName = 'CheckboxesDropdown.SearchInput';

export const SearchClear = forwardRef<HTMLButtonElement, SearchClearProps>(
  (props, ref) => <KitSearch.Clear {...props} ref={ref} />
);

SearchClear.displayName = 'CheckboxesDropdown.SearchClear';
