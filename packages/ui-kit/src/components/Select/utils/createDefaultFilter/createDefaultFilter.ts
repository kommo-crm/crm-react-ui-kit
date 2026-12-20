import {
  getSelectItemTitle,
  type SelectFilter,
  type SelectItem,
} from '../../Select.types';

const splitIntoWords = (text: string) =>
  text.toLowerCase().split(/\s+/).filter(Boolean);

/**
 * Assigns each query word to a distinct option word that contains it.
 */
const matchesWords = (textWords: string[], queryWords: string[]) => {
  if (queryWords.length > textWords.length) {
    return false;
  }

  const assigned = new Map<number, string>();
  const nextFree = new Map<string, number>();

  const takeWord = (word: string, visited: Set<number>): boolean => {
    /**
     * An occupied position stays occupied when its match moves.
     */
    for (let i = nextFree.get(word) ?? 0; i < textWords.length; i++) {
      if (!assigned.has(i) && textWords[i].includes(word)) {
        nextFree.set(word, i + 1);
        assigned.set(i, word);

        return true;
      }
    }

    nextFree.set(word, textWords.length);

    for (const [index, other] of assigned) {
      if (
        other === word ||
        visited.has(index) ||
        !textWords[index].includes(word)
      ) {
        continue;
      }

      visited.add(index);

      if (takeWord(other, visited)) {
        assigned.set(index, word);

        return true;
      }
    }

    return false;
  };

  return queryWords.every((word) => takeWord(word, new Set()));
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
