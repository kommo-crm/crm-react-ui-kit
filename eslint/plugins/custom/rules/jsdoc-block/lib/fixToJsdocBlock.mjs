const mentionsV2Marker = (comment) => comment.value.includes('@uikit-v2');

/**
 * Text of a comment without its delimiters, line by line.
 */
const getCommentLines = ([comment, ...rest]) => {
  const lines =
    comment.type === 'Line'
      ? [comment, ...rest].map(({ value }) => value.replace(/^\s/, ''))
      : comment.value.split('\n').map((line) => line.replace(/^\s*\*?\s?/, ''));

  return lines
    .join('\n')
    .replace(/^\s*\n|\s+$/g, '')
    .split('\n');
};

/**
 * Rewrites a comment that stands on its own lines. A comment next to code needs
 * a new place, and one next to the `@uikit-v2` marker can be a part of it, so
 * the author moves both.
 */
export const fixToJsdocBlock = (sourceCode, group) => {
  const first = group[0];
  const last = group.at(-1);
  const firstLine = sourceCode.lines[first.loc.start.line - 1];
  const before = firstLine.slice(0, first.loc.start.column).trim();
  const after = sourceCode.lines[last.loc.end.line - 1]
    .slice(last.loc.end.column)
    .trim();
  const isAlone = !before && !after;
  const isJsxComment = before === '{' && after === '}';
  const isNextToMarker = sourceCode
    .getAllComments()
    .some(
      (comment) =>
        mentionsV2Marker(comment) &&
        comment.loc.end.line >= first.loc.start.line - 1 &&
        comment.loc.start.line <= last.loc.end.line + 1
    );
  const lines = getCommentLines(group);
  const text = lines.join('\n');

  if (
    (!isAlone && !isJsxComment) ||
    isNextToMarker ||
    !text ||
    text.includes('*/')
  ) {
    return null;
  }

  const indent = firstLine.match(/^\s*/)[0];
  const block = [
    '/**',
    ...lines.map((line) => `${indent} * ${line}`.trimEnd()),
    `${indent} */`,
  ].join('\n');

  return (fixer) =>
    fixer.replaceTextRange([first.range[0], last.range[1]], block);
};
