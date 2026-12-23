import React, { forwardRef } from 'react';

import { Input } from '@ui-kit/components/Input';

import { INPUT_DISPLAY_NAME } from '../../Suggest.parts';

import { Completion } from './Completion';
import { type SuggestInputProps } from './Field.props';
import { useField } from './useField';

type I = HTMLInputElement;

export const SuggestInput = forwardRef<I, SuggestInputProps>((props, ref) => {
  const { theme, isInvalid, invalidDescription, ...rest } = props;

  const { fieldProps, completion } = useField(INPUT_DISPLAY_NAME, rest, ref);

  return (
    <>
      <Input
        {...fieldProps}
        theme={theme}
        isInvalid={isInvalid}
        invalidDescription={invalidDescription}
      />
      {completion && (
        <Completion fieldName={INPUT_DISPLAY_NAME} completion={completion} />
      )}
    </>
  );
});

SuggestInput.displayName = INPUT_DISPLAY_NAME;
