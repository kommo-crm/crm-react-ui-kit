import { type InputProps } from '@ui-kit/components/Input';

import { type FieldOwnProps, type PlaceholderProps } from '../Field';

/**
 * Props of `Input` without the ones that `Suggest.Field` sets. `className` goes
 * to the wrapper of the field, `ref` and the rest of the props – to the `input`.
 * While the options load, a spinner takes the place of `after`.
 */
export interface SuggestInputProps
  extends Omit<InputProps, FieldOwnProps | keyof PlaceholderProps>,
    PlaceholderProps {}
