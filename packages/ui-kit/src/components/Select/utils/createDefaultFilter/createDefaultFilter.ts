import { getSelectItemTitle, type SelectFilter } from '../../Select.types';

const splitIntoWords = (text: string) =>
  text.toLowerCase().split(/\s+/).filter(Boolean);

/**
 * Checks that every query word is found inside its own word of the text.
 * Tries the next text word when a match leaves no word for the rest of the
 * query: "a ab" matches "ab a" only with "a" taken by the second word.
 */
const matchesWords = (
  textWords: string[],
  queryWords: string[],
  usedTextWords = new Set<number>(),
  queryIndex = 0
): boolean => {
  if (queryIndex === queryWords.length) {
    return true;
  }

  return textWords.some((textWord, textIndex) => {
    if (
      usedTextWords.has(textIndex) ||
      !textWord.includes(queryWords[queryIndex])
    ) {
      return false;
    }

    usedTextWords.add(textIndex);

    if (matchesWords(textWords, queryWords, usedTextWords, queryIndex + 1)) {
      return true;
    }

    usedTextWords.delete(textIndex);

    return false;
  });
};

/**
 * Default check of the options for a query. Every query word has to be found
 * inside its own word of the option title, case-insensitive and in any order.
 * The title is `title` of the option, or `option` when it is a string.
 */
export const createDefaultFilter: SelectFilter = (query) => {
  const queryWords = splitIntoWords(query);

  return (item) => {
    if (queryWords.length === 0) {
      return true;
    }

    const title = getSelectItemTitle(item);

    return (
      title !== undefined && matchesWords(splitIntoWords(title), queryWords)
    );
  };
};
