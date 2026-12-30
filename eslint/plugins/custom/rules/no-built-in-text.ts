import {
  AST_NODE_TYPES,
  ASTUtils,
  ESLintUtils,
  type TSESTree,
} from '@typescript-eslint/utils';

/**
 * Attributes whose text a person sees or a screen reader reads.
 */
const TEXT_ATTRIBUTES = new Set([
  'alt',
  'aria-description',
  'aria-label',
  'aria-placeholder',
  'aria-roledescription',
  'aria-valuetext',
  'placeholder',
  'title',
]);

const hasWord = (text: string) => /\p{L}{2}/u.test(text);

/**
 * Texts that an expression can give as its value. The condition of a ternary
 * is not one of them: `typeof children === 'string'` compares a string.
 */
const getBuiltInTexts = (
  node: TSESTree.Node | null | undefined
): TSESTree.Node[] => {
  switch (node?.type) {
    case AST_NODE_TYPES.Literal:
      return typeof node.value === 'string' && hasWord(node.value)
        ? [node]
        : [];
    case AST_NODE_TYPES.TemplateLiteral:
      return node.quasis.some((quasi) => hasWord(quasi.value.cooked))
        ? [node]
        : node.expressions.flatMap(getBuiltInTexts);
    case AST_NODE_TYPES.BinaryExpression:
      return node.operator === '+'
        ? [...getBuiltInTexts(node.left), ...getBuiltInTexts(node.right)]
        : [];
    case AST_NODE_TYPES.TSAsExpression:
    case AST_NODE_TYPES.TSSatisfiesExpression:
    case AST_NODE_TYPES.JSXExpressionContainer:
      return getBuiltInTexts(node.expression);
    case AST_NODE_TYPES.ConditionalExpression:
      return [
        ...getBuiltInTexts(node.consequent),
        ...getBuiltInTexts(node.alternate),
      ];
    case AST_NODE_TYPES.LogicalExpression:
      return [...getBuiltInTexts(node.left), ...getBuiltInTexts(node.right)];
    default:
      return [];
  }
};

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
