import { AST_TOKEN_TYPES, type TSESTree } from '@typescript-eslint/utils';

import { COMMENT_DIRECTIVES } from '../constants';

/**
 * Comment that a tool reads: a directive, a license that starts with `/*!`, or
 * a shebang, which the parser gives as a comment of its own type.
 */
export const isDirective = ({ type, value }: TSESTree.Comment) => {
  if (type !== AST_TOKEN_TYPES.Line && type !== AST_TOKEN_TYPES.Block) {
    return true;
  }

  return (
    (type === AST_TOKEN_TYPES.Block && value.startsWith('!')) ||
    COMMENT_DIRECTIVES.some((directive) => directive.test(value.trimStart()))
  );
};
