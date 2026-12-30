import { AST_TOKEN_TYPES, ESLintUtils } from '@typescript-eslint/utils';

import type { CommentGroup } from './types';

import { COMMENT_DIRECTIVES } from './constants';
import { fixToJsdocBlock } from './lib/fixToJsdocBlock';

export const jsdocBlock = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: 'layout',
    fixable: 'code',
    schema: [],
    messages: {
      useBlock: 'Use a multi-line JSDoc comment.',
      markerFormat:
        'Write the marker as `// @uikit-v2 Issue: #N`: JSDoc is published in the prop docs.',
    },
  },
  defaultOptions: [],
  create: (context) => ({
    Program: () => {
      const groups: CommentGroup[] = [];

      for (const comment of context.sourceCode.getAllComments()) {
        if (
          comment.type !== AST_TOKEN_TYPES.Line &&
          comment.type !== AST_TOKEN_TYPES.Block
        ) {
          continue;
        }

        if (
          comment.type === AST_TOKEN_TYPES.Block &&
          /^\s*\*\s*@uikit-v2\b/m.test(comment.value)
        ) {
          context.report({
            loc: comment.loc,
            messageId: 'markerFormat',
          });
          continue;
        }

        if (
          comment.type === AST_TOKEN_TYPES.Block &&
          comment.value.startsWith('*') &&
          comment.loc.start.line !== comment.loc.end.line
        ) {
          continue;
        }

        const value = comment.value.trimStart();

        if (
          (comment.type === AST_TOKEN_TYPES.Block &&
            comment.value.startsWith('!')) ||
          COMMENT_DIRECTIVES.some((directive) => directive.test(value))
        ) {
          continue;
        }

        if (/^@uikit-v2\b/.test(value)) {
          context.report({
            loc: comment.loc,
            messageId: 'markerFormat',
          });
          continue;
        }

        const group = groups.at(-1);
        const previous = group?.at(-1);

        if (
          group &&
          previous?.type === AST_TOKEN_TYPES.Line &&
          comment.type === AST_TOKEN_TYPES.Line &&
          previous.loc.start.line === comment.loc.start.line - 1 &&
          previous.loc.start.column === comment.loc.start.column
        ) {
          group.push(comment);
        } else {
          groups.push([comment]);
        }
      }

      for (const group of groups) {
        context.report({
          loc: {
            start: group[0].loc.start,
            end: (group.at(-1) ?? group[0]).loc.end,
          },
          messageId: 'useBlock',
          fix: fixToJsdocBlock(context.sourceCode, group),
        });
      }
    },
  }),
});
