import { createComponentContext } from '@ui-kit/lib/react';

import { OPTIONS_DISPLAY_NAME } from '../../Select.parts';

export interface SelectOptionsContextProps {
  /**
   * Marks `Select.LoadingMore` as mounted; returns the function that marks
   * it as unmounted.
   */
  registerLoadingMore: () => () => void;
}

const [SelectOptionsProvider, useSelectOptionsContext] =
  createComponentContext<SelectOptionsContextProps>(OPTIONS_DISPLAY_NAME);

export { SelectOptionsProvider, useSelectOptionsContext };
