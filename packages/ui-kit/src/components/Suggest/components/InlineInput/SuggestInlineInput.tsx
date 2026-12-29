import React, { forwardRef } from 'react';
import cx from 'classnames';

import { InlineInput } from '@ui-kit/components/InlineInput';

import { isValidRenderValue } from '@ui-kit/lib/utils';

import { INLINE_INPUT_DISPLAY_NAME } from '../../Suggest.parts';

import { useFieldPart } from '../Field';

import { type SuggestInlineInputProps } from './InlineInput.props';

import s from './SuggestInlineInput.module.css';

type I = HTMLInputElement;

export const SuggestInlineInput = forwardRef<I, SuggestInlineInputProps>(
  (props, ref) => {
    const {
      isPlaceholderVisibleOnFocus = true,
      after,
      className,
      ...rest
    } = props;

    const { refs, setAfter, spinner } = useFieldPart(
      INLINE_INPUT_DISPLAY_NAME,
      ref
    );

    const content = spinner ?? after;

    return (
      <InlineInput
        {...rest}
        ref={refs}
        isPlaceholderVisibleOnFocus={isPlaceholderVisibleOnFocus}
        after={
          isValidRenderValue(content) ? (
            <span ref={setAfter} className={s.after}>
              {content}
            </span>
          ) : undefined
        }
        className={cx(s.inline_input, className)}
      />
    );
  }
);

SuggestInlineInput.displayName = INLINE_INPUT_DISPLAY_NAME;
