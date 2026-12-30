import { COMMENT_DIRECTIVES } from './constants.mjs';
import { fixToJsdocBlock } from './lib/fixToJsdocBlock.mjs';

export const jsdocBlock = {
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
  create: (context) => ({
    Program: () => {
      const groups = [];

      for (const comment of context.sourceCode.getAllComments()) {
        if (comment.type !== 'Line' && comment.type !== 'Block') {
          continue;
        }

        if (
          comment.type === 'Block' &&
          /^\s*\*\s*@uikit-v2\b/m.test(comment.value)
        ) {
          context.report({
            loc: comment.loc,
            messageId: 'markerFormat',
          });
          continue;
        }

        if (
          comment.type === 'Block' &&
          comment.value.startsWith('*') &&
          comment.loc.start.line !== comment.loc.end.line
        ) {
          continue;
        }

        const value = comment.value.trimStart();

        if (
          (comment.type === 'Block' && comment.value.startsWith('!')) ||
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
          previous?.type === 'Line' &&
          comment.type === 'Line' &&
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
            end: group.at(-1).loc.end,
          },
          messageId: 'useBlock',
          fix: fixToJsdocBlock(context.sourceCode, group),
        });
      }
    },
  }),
};
