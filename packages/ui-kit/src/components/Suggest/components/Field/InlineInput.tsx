import React, { forwardRef } from 'react';

import { InlineInput } from '@ui-kit/components/InlineInput';

import { isValidRenderValue } from '@ui-kit/lib/utils';

import { useSuggestContext } from '../../Suggest.context';
import { INLINE_INPUT_DISPLAY_NAME } from '../../Suggest.parts';

import { Completion } from './Completion';
import { type SuggestInlineInputProps } from './Field.props';
import { useField } from './useField';

import s from './SuggestInlineInput.module.css';

type I = HTMLInputElement;

export const SuggestInlineInput = forwardRef<I, SuggestInlineInputProps>(
  (props, ref) => {
    const { theme, isInvalid, invalidDescription, ...rest } = props;

    const { setAfter } = useSuggestContext(INLINE_INPUT_DISPLAY_NAME);
    const { fieldProps, completionProps } = useField(
      INLINE_INPUT_DISPLAY_NAME,
      rest,
      ref
    );

    return (
      <>
        <InlineInput
          {...fieldProps}
          theme={theme}
          after={
            isValidRenderValue(fieldProps.after) ? (
              <span ref={setAfter} className={s.after}>
                {fieldProps.after}
              </span>
            ) : undefined
          }
          isInvalid={isInvalid}
          invalidDescription={invalidDescription}
        />
        {completionProps.completion && <Completion {...completionProps} />}
      </>
    );
  }
);

SuggestInlineInput.displayName = INLINE_INPUT_DISPLAY_NAME;
