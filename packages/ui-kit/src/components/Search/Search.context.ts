import { createComponentContext } from '@ui-kit/lib/react';

import { type SearchContextProps } from './Search.props';
import { SEARCH_DISPLAY_NAMES } from './Search.constants';

const [SearchProvider, useSearchContext] =
  createComponentContext<SearchContextProps>(SEARCH_DISPLAY_NAMES.root);

export { SearchProvider, useSearchContext };
