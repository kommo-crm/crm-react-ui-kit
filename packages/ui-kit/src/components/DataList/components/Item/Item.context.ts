import { createComponentContext } from '@ui-kit/lib/react';

import type { ItemContextProps } from './Item.props';

const DISPLAY_NAME = 'DataList.Item';

const [ItemProvider, useItemContext] =
  createComponentContext<ItemContextProps>(DISPLAY_NAME);

export { ItemProvider, useItemContext, DISPLAY_NAME };
