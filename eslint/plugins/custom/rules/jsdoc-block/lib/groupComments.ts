import { AST_TOKEN_TYPES, type TSESTree } from '@typescript-eslint/utils';

import type { CommentGroup } from '../types';

const isNextLine = (previous: TSESTree.Comment, comment: TSESTree.Comment) =>
  previous.type === AST_TOKEN_TYPES.Line &&
  comment.type === AST_TOKEN_TYPES.Line &&
  previous.loc.start.line === comment.loc.start.line - 1 &&
  previous.loc.start.column === comment.loc.start.column;

/**
 * Joins line comments that follow each other in one column: together they are
 * one text and become one block.
 */
export const groupComments = (comments: TSESTree.Comment[]) => {
  const groups: CommentGroup[] = [];

  for (const comment of comments) {
    const group = groups.at(-1);
    const previous = group?.at(-1);

    if (group && previous && isNextLine(previous, comment)) {
      group.push(comment);
    } else {
      groups.push([comment]);
    }
  }

  return groups;
};
