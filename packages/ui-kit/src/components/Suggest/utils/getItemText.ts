import { getSelectItemTitle } from '@ui-kit/components/Select/Select.types';

import { type SuggestItem } from '../Suggest.types';

/**
 * Returns the text that the field shows for an option. The built-in filter
 * of Select searches in the same text.
 */
export const getItemText = (item: SuggestItem) =>
  getSelectItemTitle(item) ?? '';
