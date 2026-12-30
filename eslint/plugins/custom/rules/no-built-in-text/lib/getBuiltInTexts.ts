import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';

import { hasWord } from './hasWord';

/**
 * Texts that an expression can give as its value. The condition of a ternary
 * is not one of them: `typeof children === 'string'` compares a string.
 */
export const getBuiltInTexts = (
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
