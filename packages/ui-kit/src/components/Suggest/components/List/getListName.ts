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
export const getListName = (input: HTMLInputElement | null): ListName => {
  const labelledBy = input?.getAttribute('aria-labelledby');

  if (labelledBy) {
    return { 'aria-labelledby': labelledBy };
  }

  const label = input?.labels?.[0];
  const name =
    input?.getAttribute('aria-label') ||
    (label && getLabelText(label)) ||
    input?.placeholder;

  return name ? { 'aria-label': name } : {};
};
