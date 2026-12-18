import { useContext } from 'react';

import { CONTENT_DISPLAY_NAME } from '../../../../Select.parts';

import { ContentPresenceContext } from '../../Content.context';

/**
 * Checks that a part stands inside a list box of its own Select. A Select
 * inside the box, e.g. in its footer, starts its own parts: the context
 * of the outer box does not reach them.
 */
export const useContentPart = (consumerName: string) => {
  if (!useContext(ContentPresenceContext)) {
    throw new Error(
      `\`${consumerName}\` must be used within \`${CONTENT_DISPLAY_NAME}\``
    );
  }
};
