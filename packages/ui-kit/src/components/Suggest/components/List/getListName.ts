import { type SuggestFieldElement } from '../../Suggest.types';

type ListName =
  | { 'aria-labelledby': string }
  | { 'aria-label': string }
  | Record<string, never>;

/**
 * Returns the text of a label without the completion, which a label around
 * the field contains.
 */
const getLabelText = (label: HTMLLabelElement) => {
  const copy = label.cloneNode(true) as HTMLLabelElement;

  copy
    .querySelectorAll('[aria-hidden="true"]')
    .forEach((node) => node.remove());

  return copy.textContent?.trim();
};

/**
 * Returns the accessible name of the list: the one of the field.
 */
export const getListName = (input: SuggestFieldElement | null): ListName => {
  const labelledBy = input?.getAttribute('aria-labelledby');

  if (labelledBy) {
    return { 'aria-labelledby': labelledBy };
  }

  /**
   * The order in which the browser looks for the name of a field.
   */
  const name =
    input?.getAttribute('aria-label') ||
    Array.from(input?.labels ?? [], getLabelText).join(' ') ||
    input?.title ||
    input?.placeholder;

  return name ? { 'aria-label': name } : {};
};
