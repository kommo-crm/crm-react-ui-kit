import { createComponentContext } from '@ui-kit/lib/react';

import { FIELD_DISPLAY_NAME } from '../../Suggest.parts';

export interface FieldContextProps {
  /**
   * Flag, the options are loading or a query waits for the pause.
   */
  isSpinnerShown: boolean;
  /**
   * Element with the border of a field of the kit; null – the field has not
   * rendered or belongs to the consumer.
   */
  frame: HTMLElement | null;
  /**
   * Stores the element that the list stands under.
   */
  setFrame: (frame: HTMLElement | null) => void;
  /**
   * Stores the element that the list ends with when it stands after the frame.
   */
  setAfter: (after: HTMLElement | null) => void;
}

export const [FieldProvider, useFieldContext] =
  createComponentContext<FieldContextProps>(FIELD_DISPLAY_NAME);
