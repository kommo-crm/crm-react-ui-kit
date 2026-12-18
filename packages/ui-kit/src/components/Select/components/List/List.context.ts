import { type KeyboardEventHandler } from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

export interface SelectListContextProps {
  /**
   * Handles the keys of the list: the arrows move the highlight,
   * Enter and Space select the highlighted option, Escape closes the list.
   * Content of the list box that holds the focus itself, such as a search
   * field, passes its keys here.
   */
  onKeyDown: KeyboardEventHandler<HTMLElement>;
  /**
   * Highlights the option at the index and scrolls it to the middle
   * of the options, as the arrows do. A search field highlights
   * the first match with it.
   */
  highlightOption: (index: number) => void;
}

const [SelectListProvider, useSelectListContext] =
  createComponentContext<SelectListContextProps>('Select.List');

export { SelectListProvider, useSelectListContext };
