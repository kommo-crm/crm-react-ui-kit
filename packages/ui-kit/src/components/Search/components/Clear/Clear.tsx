import React, { forwardRef, type MouseEvent } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import CrossIcon from '@ui-kit/icons/cross.svg';

import { useSearchContext } from '../../Search.context';
import { SEARCH_DISPLAY_NAMES } from '../../Search.constants';

import { type ClearProps } from './Clear.props';
import { type SearchClearThemeType } from './Clear.themes';

import s from './SearchClear.module.css';

type El = HTMLButtonElement;

const DISPLAY_NAME = SEARCH_DISPLAY_NAMES.clear;

export const Clear = forwardRef<El, ClearProps>((props, ref) => {
  const { className, theme, children, onClick, onMouseDown, ...rest } = props;

  const themeClassName = useThemeClassName<SearchClearThemeType>(theme);

  const { query, changeQuery, inputRef } = useSearchContext(DISPLAY_NAME);

  /**
   * Keeps focus in the input: a click on a button moves focus to the button
   * on `mousedown`.
   */
  const handleMouseDown = (event: MouseEvent<El>) => {
    onMouseDown?.(event);
    event.preventDefault();
  };

  /**
   * The consumer cancels the clearing with `preventDefault`.
   */
  const handleClick = (event: MouseEvent<El>) => {
    onClick?.(event);

    if (event.defaultPrevented) {
      return;
    }

    changeQuery('');
    inputRef.current?.focus();
  };

  if (!query) {
    return null;
  }

  return (
    <button
      ref={ref}
      className={cx(s.search_clear, themeClassName, className)}
      {...rest}
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      onMouseDown={handleMouseDown}
      onClick={handleClick}
    >
      {children ?? <CrossIcon />}
    </button>
  );
});

Clear.displayName = DISPLAY_NAME;
