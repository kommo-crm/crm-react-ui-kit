import { useContext } from 'react';

import { LIST_DISPLAY_NAME } from '../../../../Select.parts';

import {
  ContentPresenceContext,
  useSelectListContext,
} from '../../Content.context';

/**
 * Checks that a part stands inside a list box of its own Select and returns
 * the context of that box. A Select inside the box starts its own parts:
 * the context of the outer box does not reach them.
 */
export const useContentPart = (consumerName: string) => {
  if (!useContext(ContentPresenceContext)) {
    throw new Error(
      `\`${consumerName}\` must be used within \`${LIST_DISPLAY_NAME}\``
    );
  }

  return useSelectListContext(consumerName);
};
