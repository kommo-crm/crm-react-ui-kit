import { AST_TOKEN_TYPES, type TSESTree } from '@typescript-eslint/utils';

import { isDirective } from './isDirective';

/**
 * `@uikit-v2` marker that is written in JSDoc or has no number of an issue.
 */
export const isMalformedMarker = (comment: TSESTree.Comment) => {
  const isInJsdoc =
    comment.type === AST_TOKEN_TYPES.Block &&
    /^\s*\*\s*@uikit-v2\b/m.test(comment.value);

  return (
    isInJsdoc ||
    (/^\s*@uikit-v2\b/.test(comment.value) && !isDirective(comment))
  );
};
