import { ESLintUtils } from '@typescript-eslint/utils';

import { fixToJsdocBlock } from './lib/fixToJsdocBlock';
import { groupComments } from './lib/groupComments';
import { isDirective } from './lib/isDirective';
import { isJsdocBlock } from './lib/isJsdocBlock';
import { isMalformedMarker } from './lib/isMalformedMarker';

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
      const comments = context.sourceCode.getAllComments();
      const malformedMarkers = comments.filter(isMalformedMarker);
      const plainComments = comments.filter(
        (comment) =>
          !isMalformedMarker(comment) &&
          !isJsdocBlock(comment) &&
          !isDirective(comment)
      );

      for (const { loc } of malformedMarkers) {
        context.report({ loc, messageId: 'markerFormat' });
      }

      for (const group of groupComments(plainComments)) {
        const last = group.at(-1) ?? group[0];

        context.report({
          loc: { start: group[0].loc.start, end: last.loc.end },
          messageId: 'useBlock',
          fix: fixToJsdocBlock(context.sourceCode, group),
        });
      }
    },
  }),
});
