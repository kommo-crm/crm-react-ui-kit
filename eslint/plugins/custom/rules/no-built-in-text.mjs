/**
 * Attributes whose text a person sees or a screen reader reads.
 */
const textAttributes = new Set([
  'alt',
  'aria-description',
  'aria-label',
  'aria-placeholder',
  'aria-roledescription',
  'aria-valuetext',
  'placeholder',
  'title',
]);

const hasWord = (text) => /\p{L}{2}/u.test(text);

/**
 * Texts that an expression can give as its value. The condition of a ternary
 * is not one of them: `typeof children === 'string'` compares a string.
 */
const getBuiltInTexts = (node) => {
  switch (node?.type) {
    case 'Literal':
      return typeof node.value === 'string' && hasWord(node.value)
        ? [node]
        : [];
    case 'TemplateLiteral':
      return node.quasis.some((quasi) => hasWord(quasi.value.cooked))
        ? [node]
        : node.expressions.flatMap(getBuiltInTexts);
    case 'BinaryExpression':
      return node.operator === '+'
        ? [...getBuiltInTexts(node.left), ...getBuiltInTexts(node.right)]
        : [];
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'JSXExpressionContainer':
      return getBuiltInTexts(node.expression);
    case 'ConditionalExpression':
      return [
        ...getBuiltInTexts(node.consequent),
        ...getBuiltInTexts(node.alternate),
      ];
    case 'LogicalExpression':
      return [...getBuiltInTexts(node.left), ...getBuiltInTexts(node.right)];
    default:
      return [];
  }
};

export const noBuiltInText = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      takeFromConsumer:
        'The kit has no translations: take this text from the consumer, usually through `labels`.',
    },
  },
  create: (context) => {
    const report = (value) => {
      for (const node of getBuiltInTexts(value)) {
        context.report({ node, messageId: 'takeFromConsumer' });
      }
    };

    return {
      'JSXAttribute': (node) => {
        if (textAttributes.has(node.name.name)) {
          report(node.value);
        }
      },
      'ObjectPattern > Property > AssignmentPattern': (node) => {
        const { key, computed } = node.parent;

        if (!computed && textAttributes.has(key.value ?? key.name)) {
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
};
