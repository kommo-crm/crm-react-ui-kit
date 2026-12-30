import { AST_NODE_TYPES } from '@typescript-eslint/utils';

import type { FunctionNode } from '../types';

/**
 * Class and object methods, constructors, getters and setters.
 */
export const isMethod = (node: FunctionNode) => {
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
