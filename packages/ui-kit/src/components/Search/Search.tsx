import React, { forwardRef, useCallback, useRef, useState } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type SearchProps } from './Search.props';
import { type SearchThemeType } from './Search.themes';
import { SearchProvider } from './Search.context';
import { SEARCH_DISPLAY_NAMES } from './Search.constants';

import { Icon } from './components/Icon';
import { Input } from './components/Input';
import { Clear } from './components/Clear';

import s from './Search.module.css';

type El = HTMLDivElement;

const SearchRoot = forwardRef<El, SearchProps>((props, ref) => {
  const {
    className,
    theme,
    value,
    defaultValue = '',
    onChange,
    children,
    inputRef: inputRefProp,
    inputAriaProps,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<SearchThemeType>(theme);

  /**
   * The mode is fixed on mount: a field mounted with `value` stays controlled
   * even when `value` becomes `undefined`.
   */
  const { current: isControlled } = useRef('value' in props);
  const [ownQuery, setOwnQuery] = useState(defaultValue);
  const query = isControlled ? (value ?? '') : ownQuery;

  const ownInputRef = useRef<HTMLInputElement>(null);
  const inputRef = inputRefProp ?? ownInputRef;

  const changeQuery = useCallback(
    (nextQuery: string) => {
      if (!isControlled) {
        setOwnQuery(nextQuery);
      }

      onChange?.(nextQuery);
    },
    [isControlled, onChange]
  );

  return (
    <SearchProvider
      query={query}
      changeQuery={changeQuery}
      inputRef={inputRef}
      inputAriaProps={inputAriaProps}
    >
      <div
        ref={ref}
        className={cx(s.search, themeClassName, className)}
        {...rest}
      >
        {children}
      </div>
    </SearchProvider>
  );
});

SearchRoot.displayName = SEARCH_DISPLAY_NAMES.root;

export const Search = Object.assign(SearchRoot, {
  /**
   * Magnifier before the input: a decorative `span`, hidden from
   * assistive technology.
   */
  Icon,
  /**
   * Native text input of the query.
   */
  Input,
  /**
   * Button after the input that clears the query. It is rendered while
   * the query is not empty.
   */
  Clear,
});
