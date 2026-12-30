import {
  AST_NODE_TYPES,
  ESLintUtils,
  type TSESTree,
} from '@typescript-eslint/utils';

type FunctionNode = TSESTree.FunctionDeclaration | TSESTree.FunctionExpression;

/**
 * Class and object methods, constructors, getters and setters.
 */
const isMethod = (node: FunctionNode) => {
  const { parent } = node;

  switch (parent.type) {
    case AST_NODE_TYPES.MethodDefinition:
      return parent.value === node;
    case AST_NODE_TYPES.Property:
      return parent.value === node && (parent.method || parent.kind !== 'init');
    default:
      return false;
  }
};

/**
 * Implementation of a function that has overload signatures next to it.
 */
const isOverloaded = (node: FunctionNode) => {
  if (node.type !== AST_NODE_TYPES.FunctionDeclaration) {
    return false;
  }

  const isExported =
    node.parent.type === AST_NODE_TYPES.ExportNamedDeclaration ||
    node.parent.type === AST_NODE_TYPES.ExportDefaultDeclaration;
  const scope = isExported ? node.parent.parent : node.parent;

  if (!scope || !('body' in scope) || !Array.isArray(scope.body)) {
    return false;
  }

  const siblings: TSESTree.Node[] = scope.body;

  return siblings.some((sibling) => {
    const declaration =
      'declaration' in sibling && sibling.declaration
        ? sibling.declaration
        : sibling;

    return (
      declaration.type === AST_NODE_TYPES.TSDeclareFunction &&
      declaration.id?.name === node.id?.name
    );
  });
};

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
