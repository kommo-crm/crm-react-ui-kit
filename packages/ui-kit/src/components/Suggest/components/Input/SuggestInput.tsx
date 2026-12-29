import React, { forwardRef } from 'react';
import cx from 'classnames';

import { Input } from '@ui-kit/components/Input';

import { INPUT_DISPLAY_NAME } from '../../Suggest.parts';

import { useFieldPart } from '../Field';

import { type SuggestInputProps } from './Input.props';

import s from './SuggestInput.module.css';

type I = HTMLInputElement;

export const SuggestInput = forwardRef<I, SuggestInputProps>((props, ref) => {
  const {
    isPlaceholderVisibleOnFocus = true,
    after,
    className,
    ...rest
  } = props;

  const { refs, spinner } = useFieldPart(INPUT_DISPLAY_NAME, ref);

  return (
    <Input
      {...rest}
      ref={refs}
      isPlaceholderVisibleOnFocus={isPlaceholderVisibleOnFocus}
      after={spinner ?? after}
      className={cx(s.input, className)}
    />
  );
});

SuggestInput.displayName = INPUT_DISPLAY_NAME;
