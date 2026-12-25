import React, { forwardRef, useMemo, type ChangeEvent } from 'react';
import cx from 'classnames';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useSearchContext } from '../../Search.context';
import { SEARCH_DISPLAY_NAMES } from '../../Search.constants';

import { type InputProps } from './Input.props';

import s from './SearchInput.module.css';

type El = HTMLInputElement;

const DISPLAY_NAME = SEARCH_DISPLAY_NAMES.input;

export const Input = forwardRef<El, InputProps>((props, ref) => {
  const { className, ...rest } = props;

  const { query, changeQuery, inputRef, inputAriaProps } =
    useSearchContext(DISPLAY_NAME);

  const refs = useMemo(() => mergeRefs(inputRef, ref), [inputRef, ref]);

  const handleChange = (event: ChangeEvent<El>) => {
    changeQuery(event.target.value);
  };

  return (
    <input
      ref={refs}
      className={cx(s.search_input, className)}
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
