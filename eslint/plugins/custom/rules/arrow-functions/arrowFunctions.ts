import { ESLintUtils } from '@typescript-eslint/utils';

import type { FunctionNode } from './types';

import { isMethod } from './lib/isMethod';
import { isOverloaded } from './lib/isOverloaded';

export const arrowFunctions = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: 'suggestion',
    schema: [],
    messages: { useArrow: 'Use an arrow function.' },
  },
  defaultOptions: [],
  create: (context) => ({
    'FunctionDeclaration, FunctionExpression': (node: FunctionNode) => {
      if (node.generator || isMethod(node) || isOverloaded(node)) {
        return;
      }

      context.report({ node, messageId: 'useArrow' });
    },
  }),
});
