import { type CheckboxProps as KitCheckboxProps } from '@ui-kit/components/Checkbox/Checkbox.props';

/**
 * Props of the kit `Checkbox` without the state: the dropdown sets it.
 * `className` goes to the wrapper `div`, `ref` and the rest of the props
 * to the native input.
 */
export type CheckboxProps = Omit<
  KitCheckboxProps,
  | 'isChecked'
  | 'isDefaultChecked'
  | 'onChange'
  | 'value'
  | 'isDisabled'
  | 'checkedStyle'
>;
