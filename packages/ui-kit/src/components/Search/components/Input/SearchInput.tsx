import React, { forwardRef, useMemo, type ChangeEvent } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useSearchContext } from '../../Search.context';
import { SEARCH_DISPLAY_NAMES } from '../../Search.constants';

import { type InputProps } from './Input.props';
import { type SearchInputThemeType } from './Input.themes';

import s from './SearchInput.module.css';

type El = HTMLInputElement;

const DISPLAY_NAME = SEARCH_DISPLAY_NAMES.input;

export const Input = forwardRef<El, InputProps>((props, ref) => {
  const { className, theme, ...rest } = props;

  const themeClassName = useThemeClassName<SearchInputThemeType>(theme);

  const { query, changeQuery, inputRef, inputAriaProps } =
    useSearchContext(DISPLAY_NAME);

  const refs = useMemo(() => mergeRefs(inputRef, ref), [inputRef, ref]);

  const handleChange = (event: ChangeEvent<El>) => {
    changeQuery(event.target.value);
  };

  return (
    <input
      ref={refs}
      className={cx(s.search_input, themeClassName, className)}
      autoComplete="off"
      {...rest}
      {...inputAriaProps}
      type="text"
      value={query}
      onChange={handleChange}
    />
  );
});

Input.displayName = DISPLAY_NAME;
