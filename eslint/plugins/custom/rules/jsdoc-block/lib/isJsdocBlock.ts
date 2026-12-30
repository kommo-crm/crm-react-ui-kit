import { AST_TOKEN_TYPES, type TSESTree } from '@typescript-eslint/utils';

/**
 * JSDoc comment that takes more than one line.
 */
export const isJsdocBlock = ({ type, value, loc }: TSESTree.Comment) =>
  type === AST_TOKEN_TYPES.Block &&
  value.startsWith('*') &&
  loc.start.line !== loc.end.line;
