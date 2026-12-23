import React, { forwardRef } from 'react';

import { InlineInput } from '@ui-kit/components/InlineInput';

import { INLINE_INPUT_DISPLAY_NAME } from '../../Suggest.parts';

import { Completion } from './Completion';
import { type SuggestInlineInputProps } from './Field.props';
import { useField } from './useField';

type I = HTMLInputElement;

export const SuggestInlineInput = forwardRef<I, SuggestInlineInputProps>(
  (props, ref) => {
    const { theme, isInvalid, invalidDescription, ...rest } = props;

    const { fieldProps, completion } = useField(
      INLINE_INPUT_DISPLAY_NAME,
      rest,
      ref
    );

    return (
      <>
        <InlineInput
          {...fieldProps}
          theme={theme}
          isInvalid={isInvalid}
          invalidDescription={invalidDescription}
        />
        {completion && (
          <Completion
            fieldName={INLINE_INPUT_DISPLAY_NAME}
            completion={completion}
          />
        )}
      </>
    );
  }
);

SuggestInlineInput.displayName = INLINE_INPUT_DISPLAY_NAME;
