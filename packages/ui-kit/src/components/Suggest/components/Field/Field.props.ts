import { type InlineInputProps } from '@ui-kit/components/InlineInput';
import { type InputProps } from '@ui-kit/components/Input';

/**
 * Props that `Suggest` sets itself: it owns the text and the role
 * of the field, and keeps the placeholder visible in focus.
 */
type OwnProps =
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'ref'
  | 'isPlaceholderVisibleOnFocus'
  | 'role'
  | 'aria-expanded'
  | 'aria-controls'
  | 'aria-activedescendant'
  | 'aria-autocomplete';

/**
 * Props of `Input` without the ones that `Suggest` sets itself. `className` goes
 * to the wrapper of the field, `ref` and the rest of the props – to the `input`.
 * While the options load, a spinner takes the place of `after`.
 */
export type SuggestInputProps = Omit<InputProps, OwnProps>;

/**
 * Props of `InlineInput` without the ones that `Suggest` sets itself. `className` goes
 * to the wrapper of the field, `ref` and the rest of the props – to the `input`.
 * While the options load, a spinner takes the place of `after`.
 */
export type SuggestInlineInputProps = Omit<InlineInputProps, OwnProps>;
