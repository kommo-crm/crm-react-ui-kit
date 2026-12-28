export interface TextMatch {
  /**
   * Text before the match.
   */
  before: string;
  /**
   * Matched part, in the letter case of the text.
   */
  match: string;
  /**
   * Text after the match.
   */
  after: string;
}

/**
 * Finds the first literal occurrence of a query, case-insensitive. The length
 * comes from the match: `toLowerCase` can change the length of a text.
 */
export const findText = (text: string, query: string): TextMatch | null => {
  if (!query) {
    return null;
  }

  const pattern = query.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');
  const found = new RegExp(pattern, 'iu').exec(text);

  if (!found) {
    return null;
  }

  const [match] = found;

  return {
    before: text.slice(0, found.index),
    match,
    after: text.slice(found.index + match.length),
  };
};

/**
 * Returns the rest of a text that starts with the typed one; '' – the text
 * starts with something else.
 */
export const getCompletion = (text: string, typed: string) => {
  if (!typed) {
    return text;
  }

  const found = findText(text, typed);

  return found && !found.before ? found.after : '';
};
