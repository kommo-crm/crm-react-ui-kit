import { type InlineInputProps } from '@ui-kit/components/InlineInput';
import { type InputProps } from '@ui-kit/components/Input';

/**
 * Props that `Suggest` sets itself: it owns the text.
 */
type TextProps = 'value' | 'defaultValue' | 'onChange' | 'ref';

/**
 * Props of `Input` without the ones of the text. `className` goes
 * to the wrapper of the field, `ref` and the rest of the props – to the `input`.
 * While the options load, a spinner takes the place of `after`.
 * The placeholder stays visible in focus whatever
 * `isPlaceholderVisibleOnFocus` is.
 */
export type SuggestInputProps = Omit<InputProps, TextProps>;

/**
 * Props of `InlineInput` without the ones of the text. `className` goes
 * to the wrapper of the field, `ref` and the rest of the props – to the `input`.
 * While the options load, a spinner takes the place of `after`.
 * The placeholder stays visible in focus whatever
 * `isPlaceholderVisibleOnFocus` is.
 */
export type SuggestInlineInputProps = Omit<InlineInputProps, TextProps>;
