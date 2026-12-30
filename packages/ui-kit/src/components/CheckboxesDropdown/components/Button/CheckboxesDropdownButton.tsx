import React, { forwardRef, useMemo } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { ButtonLoadingContext } from './Button.context';
import { type ButtonProps } from './Button.props';
import { type CheckboxesDropdownButtonThemeType } from './Button.themes';

import s from './CheckboxesDropdownButton.module.css';

type El = HTMLDivElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Button';

export const Button = forwardRef<El, ButtonProps>((props, ref) => {
  const { theme, isLoading = false, className, children, ...rest } = props;

  const { isInvalid, isDisabled, borderRef } =
    useCheckboxesDropdownContext(DISPLAY_NAME);

  const themeClassName =
    useThemeClassName<CheckboxesDropdownButtonThemeType>(theme);

  const refs = useMemo(() => mergeRefs(borderRef, ref), [borderRef, ref]);

  return (
    <div
      {...rest}
      ref={refs}
      className={cx(
        s.button,
        { [s.invalid]: isInvalid, [s.disabled]: isDisabled },
        themeClassName,
        className
      )}
    >
      <ButtonLoadingContext.Provider value={isLoading}>
        {children}
      </ButtonLoadingContext.Provider>
      <span className={s.focus_border} />
    </div>
  );
});

Button.displayName = DISPLAY_NAME;
