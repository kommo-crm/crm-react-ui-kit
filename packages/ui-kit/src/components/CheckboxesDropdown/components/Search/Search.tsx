import React, { forwardRef } from 'react';

import {
  Search as KitSearch,
  SearchClearTheme,
  SearchIconTheme,
  SearchInputTheme,
  SearchPrimaryTheme,
  type SearchClearProps,
  type SearchFilterProps,
  type SearchIconProps,
  type SearchInputProps,
} from '@ui-kit/components/Search';
import { type SelectFilter } from '@ui-kit/components/Select/Select.types';
import { SelectSearch } from '@ui-kit/components/Select/components/Search';
import { type SelectSearchProps } from '@ui-kit/components/Select/components/Search/Search.props';

/**
 * Props of the search field: those of `Select.Search` without the theme,
 * which the dropdown sets. `ref`, `className` and the rest of the props go
 * to the root `div` of the field. With `onSearch` pass `filter`, a function
 * or `null`; `filter={null}` makes the list incomplete.
 */
export type SearchProps = Omit<
  SelectSearchProps,
  'theme' | 'filter' | 'onSearch' | 'searchDelay'
> &
  SearchFilterProps<SelectFilter>;

export const Search = forwardRef<HTMLDivElement, SearchProps>((props, ref) => (
  <SelectSearch {...props} ref={ref} theme={SearchPrimaryTheme} />
));

Search.displayName = 'CheckboxesDropdown.Search';

export const SearchIcon = forwardRef<
  HTMLSpanElement,
  Omit<SearchIconProps, 'theme'>
>((props, ref) => (
  <KitSearch.Icon {...props} ref={ref} theme={SearchIconTheme} />
));

SearchIcon.displayName = 'CheckboxesDropdown.SearchIcon';

export const SearchInput = forwardRef<
  HTMLInputElement,
  Omit<SearchInputProps, 'theme'>
>((props, ref) => (
  <KitSearch.Input {...props} ref={ref} theme={SearchInputTheme} />
));

SearchInput.displayName = 'CheckboxesDropdown.SearchInput';

export const SearchClear = forwardRef<
  HTMLButtonElement,
  Omit<SearchClearProps, 'theme'>
>((props, ref) => (
  <KitSearch.Clear {...props} ref={ref} theme={SearchClearTheme} />
));

SearchClear.displayName = 'CheckboxesDropdown.SearchClear';
