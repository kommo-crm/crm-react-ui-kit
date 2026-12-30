import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';

import type { FunctionNode } from '../types';

/**
 * Implementation of a function that has overload signatures next to it.
 */
export const isOverloaded = (node: FunctionNode) => {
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
