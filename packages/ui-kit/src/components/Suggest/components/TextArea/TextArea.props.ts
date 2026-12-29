import { type TextAreaProps } from '@ui-kit/components/TextArea';

import { type FieldOwnProps, type PlaceholderProps } from '../Field';

/**
 * Props of `TextArea` without the ones that `Suggest.Field` sets. `className`
 * goes to the wrapper of the field, `ref` and the rest of the props – to
 * the `textarea`. While the options load, a spinner shows in the top right
 * corner. Its place is always free of the text.
 */
export interface SuggestTextAreaProps
  extends Omit<TextAreaProps, FieldOwnProps | keyof PlaceholderProps>,
    PlaceholderProps {}
