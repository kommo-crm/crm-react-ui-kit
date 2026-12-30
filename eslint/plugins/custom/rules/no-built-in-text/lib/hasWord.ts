/**
 * Two letters in a row in any alphabet. A symbol, a number or a single letter
 * needs no translation.
 */
export const hasWord = (text: string) => /\p{L}{2}/u.test(text);
