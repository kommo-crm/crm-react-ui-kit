import { type InlineInputProps } from '@ui-kit/components/InlineInput';

import { type FieldOwnProps, type PlaceholderProps } from '../Field';

/**
 * Props of `InlineInput` without the ones that `Suggest.Field` sets. `className`
 * goes to the wrapper of the field, `ref` and the rest of the props – to
 * the `input`. While the options load, a spinner takes the place of `after`.
 */
export interface SuggestInlineInputProps
  extends Omit<InlineInputProps, FieldOwnProps | keyof PlaceholderProps>,
    PlaceholderProps {}
