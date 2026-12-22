import { type MutableRefObject, type RefObject } from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

import { type SelectItem } from '@ui-kit/components/Select/Select.types';

import { type CheckboxesDropdownSelection } from './CheckboxesDropdown.types';

export const DISPLAY_NAME = 'CheckboxesDropdown';

export interface CheckboxesDropdownContextProps {
  /**
   * Selected options in the order of selection.
   */
  value: SelectItem[];
  /**
   * Values of the selected options.
   */
  selectedValues: ReadonlySet<SelectItem['value']>;
  /**
   * How many of the passed options are selected.
   */
  selection: CheckboxesDropdownSelection;
  /**
   * Selects the option or removes it from the selection.
   */
  onToggleItem: (item: SelectItem) => void;
  /**
   * Selects every passed option when none is selected, otherwise clears
   * the selection.
   */
  onToggleAll: () => void;
  /**
   * Opens or closes the list; returns false when the dropdown is disabled.
   */
  onOpen: (isOpen: boolean) => boolean;
  /**
   * Flag, whether the list is open.
   */
  isOpened: boolean;
  /**
   * Flag, whether the dropdown is disabled.
   */
  isDisabled: boolean;
  /**
   * Flag, whether the options load.
   */
  isLoading: boolean;
  /**
   * Flag, whether the value did not pass validation.
   */
  isInvalid: boolean;
  /**
   * The button that opens the list.
   */
  buttonRef: RefObject<HTMLButtonElement>;
  /**
   * Flag, the focus has left the list for an element outside the dropdown,
   * so closing the list does not move it back to the button.
   */
  keepOutsideFocus: MutableRefObject<boolean>;
  /**
   * Class of the theme for the list rendered into another container.
   */
  themeClassName: string;
  /**
   * Id of the mounted error message; undefined – none is mounted.
   */
  errorId: string | undefined;
  /**
   * Sets the id of the mounted error message.
   */
  setErrorId: (id: string | undefined) => void;
}

export const [CheckboxesDropdownProvider, useCheckboxesDropdownContext] =
  createComponentContext<CheckboxesDropdownContextProps>(DISPLAY_NAME);
