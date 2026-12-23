import { type SuggestItem } from '../Suggest.types';

/**
 * Returns the text that the field shows for an option.
 */
export const getItemText = ({ title, option }: SuggestItem) =>
  title || (typeof option === 'string' ? option : '');
