type ListName =
  | { 'aria-labelledby': string }
  | { 'aria-label': string }
  | Record<string, never>;

/**
 * Returns the accessible name of the list: the one of the field.
 */
export const getListName = (input: HTMLInputElement | null): ListName => {
  const labelledBy = input?.getAttribute('aria-labelledby');

  if (labelledBy) {
    return { 'aria-labelledby': labelledBy };
  }

  const label =
    input?.getAttribute('aria-label') ||
    input?.labels?.[0]?.textContent?.trim() ||
    input?.placeholder;

  return label ? { 'aria-label': label } : {};
};
