import type React from 'react';

import { type SelectItem } from '@ui-kit/components/Select/Select.types';

import { type CheckboxesDropdownThemeType } from './CheckboxesDropdown.themes';

/**
 * Props of the root. `ref`, `className` and the rest of the props go
 * to the root `div`.
 */
export interface CheckboxesDropdownProps
  extends Omit<
    React.ComponentPropsWithoutRef<'div'>,
    'onChange' | 'defaultValue' | 'children'
  > {
  /**
   * Object with CSS theme properties of the dropdown and its parts.
   */
  theme: CheckboxesDropdownThemeType;
  /**
   * Selected options in the order the user selected them, when they are
   * stored by the parent (controlled mode). A selected value that is not
   * among the options stays selected and is shown by `option`.
   */
  value?: SelectItem[];
  /**
   * Selected options on the first render when the dropdown stores them
   * itself (uncontrolled mode).
   * @default []
   */
  defaultValue?: SelectItem[];
  /**
   * Called with the new selection after a click or Enter on an option,
   * on the select all row or on the checkbox of the button. It is called
   * in both modes. The list stays open.
   */
  onChange?: (value: SelectItem[]) => void;
  /**
   * Whether the list is open, when it is stored by the parent
   * (controlled mode).
   */
  isOpen?: boolean;
  /**
   * Whether the list is open on the first render when the dropdown stores
   * it itself (uncontrolled mode).
   * @default false
   */
  isDefaultOpen?: boolean;
  /**
   * Called when the list asks to open or to close: a click on the button,
   * the keys, a click outside, the focus leaving the list. It is called
   * in both modes.
   */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * Shows that the value did not pass validation: the border gets
   * the error colour. The text of the error is rendered by the consumer
   * next to the dropdown and linked with `aria-describedby` on `Value`.
   * @default false
   */
  isInvalid?: boolean;
  /**
   * Blocks opening the list and changing the value.
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Shows a spinner in place of the arrow and blocks the checkbox
   * of the button while the options load.
   * @default false
   */
  isLoading?: boolean;
  /**
   * `CheckboxesDropdown.Button` and `CheckboxesDropdown.List`. The dropdown
   * reads its options from the tree: `List` and `Options` have to be direct
   * children, not inside a fragment or a wrapper.
   */
  children: React.ReactNode;
}
