import {
  AST_NODE_TYPES,
  ASTUtils,
  ESLintUtils,
  type TSESTree,
} from '@typescript-eslint/utils';

import { TEXT_ATTRIBUTES } from './constants';
import { getBuiltInTexts } from './lib/getBuiltInTexts';
import { hasWord } from './lib/hasWord';

export const noBuiltInText = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      takeFromConsumer:
        'The kit has no translations: take this text from the consumer, usually through `labels`.',
    },
  },
  defaultOptions: [],
  create: (context) => {
    const report = (value: TSESTree.Node | null) => {
      for (const node of getBuiltInTexts(value)) {
        context.report({ node, messageId: 'takeFromConsumer' });
      }
    };

    return {
      'JSXAttribute': ({ name, value }) => {
        if (
          name.type === AST_NODE_TYPES.JSXIdentifier &&
          TEXT_ATTRIBUTES.has(name.name)
        ) {
          report(value);
        }
      },
      'ObjectPattern > Property > AssignmentPattern': (
        node: TSESTree.AssignmentPattern & { parent: TSESTree.Property }
      ) => {
        const name = ASTUtils.getPropertyName(node.parent);

        if (!node.parent.computed && name && TEXT_ATTRIBUTES.has(name)) {
          report(node.right);
        }
      },
      'JSXText': (node) => {
        if (hasWord(node.value)) {
          context.report({ node, messageId: 'takeFromConsumer' });
        }
      },
      ':matches(JSXElement[openingElement.name.name!="style"], JSXFragment) > JSXExpressionContainer':
        report,
    };
  },
});
