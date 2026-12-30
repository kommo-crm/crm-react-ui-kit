import type { TSESTree } from '@typescript-eslint/utils';

/**
 * One block comment, or line comments that follow each other.
 */
export type CommentGroup = [TSESTree.Comment, ...TSESTree.Comment[]];
