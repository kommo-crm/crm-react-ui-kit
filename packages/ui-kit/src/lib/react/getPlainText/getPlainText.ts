import React from 'react';

/**
 * Returns the text of `children`, `undefined` when it is empty or has elements.
 */
export const getPlainText = (children: React.ReactNode) => {
  const nodes = React.Children.toArray(children);

  if (nodes.some((node) => typeof node === 'object')) {
    return undefined;
  }

  return nodes.join('') || undefined;
};
