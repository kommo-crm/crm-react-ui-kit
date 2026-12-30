/**
 * Class and object methods, constructors, getters and setters.
 */
const isMethod = (node) =>
  node.parent.value === node &&
  (node.parent.type === 'MethodDefinition' ||
    node.parent.method ||
    node.parent.kind === 'get' ||
    node.parent.kind === 'set');

/**
 * Implementation of a function that has overload signatures next to it.
 */
const isOverloaded = (node) => {
  const statement = node.parent.type.startsWith('Export') ? node.parent : node;
  const siblings = statement.parent.body;

  return (
    node.type === 'FunctionDeclaration' &&
    Array.isArray(siblings) &&
    siblings.some((sibling) => {
      const declaration = sibling.declaration ?? sibling;

      return (
        declaration.type === 'TSDeclareFunction' &&
        declaration.id?.name === node.id?.name
      );
    })
  );
};

export const arrowFunctions = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: { useArrow: 'Use an arrow function.' },
  },
  create: (context) => ({
    'FunctionDeclaration, FunctionExpression': (node) => {
      if (node.generator || isMethod(node) || isOverloaded(node)) {
        return;
      }

      context.report({ node, messageId: 'useArrow' });
    },
  }),
};
