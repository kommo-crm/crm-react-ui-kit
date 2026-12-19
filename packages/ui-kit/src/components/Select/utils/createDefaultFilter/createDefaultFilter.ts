import {
  getSelectItemTitle,
  type SelectFilter,
  type SelectItem,
} from '../../Select.types';

const splitIntoWords = (text: string) =>
  text.toLowerCase().split(/\s+/).filter(Boolean);

/**
 * Checks that every query word is found inside its own word of the text.
 * A query word whose match leaves no word for another one takes another
 * word: "a ab" matches "ab a" only with "a" taken by the second word.
 *
 * Pairs the words by augmenting paths: each query word searches the text
 * words once, so a long query stays fast. Trying every order of the words
 * would take seconds on a query of ten short words.
 */
const matchesWords = (textWords: string[], queryWords: string[]) => {
  if (queryWords.length > textWords.length) {
    return false;
  }

  /**
   * Index of the query word that holds each text word; -1 — the word is free.
   */
  const holders = textWords.map(() => -1);

  const takeWord = (queryIndex: number, visited: boolean[]): boolean =>
    textWords.some((textWord, textIndex) => {
      if (visited[textIndex] || !textWord.includes(queryWords[queryIndex])) {
        return false;
      }

      visited[textIndex] = true;

      if (holders[textIndex] === -1 || takeWord(holders[textIndex], visited)) {
        holders[textIndex] = queryIndex;

        return true;
      }

      return false;
    });

  return queryWords.every((_, queryIndex) =>
    takeWord(
      queryIndex,
      textWords.map(() => false)
    )
  );
};

/**
 * Default check of the options for a query. Every query word has to be found
 * inside its own word of the option title, case-insensitive and in any order.
 * The title is `title` of the option, or `option` when it is a string.
 */
export const createDefaultFilter: SelectFilter = (query) => {
  const queryWords = splitIntoWords(query);
  const results = new WeakMap<
    SelectItem,
    { title: string; matches: boolean }
  >();

  return (item) => {
    if (queryWords.length === 0) {
      return true;
    }

    const title = getSelectItemTitle(item);

    if (title === undefined) {
      return false;
    }

    const previous = results.get(item);

    if (previous && previous.title === title) {
      return previous.matches;
    }

    const matches = matchesWords(splitIntoWords(title), queryWords);

    results.set(item, { title, matches });

    return matches;
  };
};
