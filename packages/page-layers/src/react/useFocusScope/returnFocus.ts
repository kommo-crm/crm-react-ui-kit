import { getGlobalState } from '../../lib/getGlobalState.js';

/**
 * Different versions of the package work with the same state, so the format is
 * only extended with optional fields.
 */
interface FocusReturnState {
  /**
   * Element that every closed scope hands its focus over to.
   */
  heirs: WeakMap<Node, Element | null>;
  /**
   * Scope that is closed but has not returned the focus yet.
   */
  returningScope: Node | null;
}

/**
 * A window may be replaced by a window of another copy of the package.
 */
const state = getGlobalState<FocusReturnState>(
  '@kommo-crm/page-layers/focus-return',
  () => ({ heirs: new WeakMap(), returningScope: null })
);

const { heirs } = state;

export const isNothingFocused = (element: Element | null) => {
  return element === null || element === document.body;
};

export const startReturn = (scopeElement: Node, heir: Element | null) => {
  heirs.set(scopeElement, heir);
  state.returningScope = scopeElement;
};

export const endReturn = (scopeElement: Node) => {
  if (state.returningScope === scopeElement) {
    state.returningScope = null;
  }
};

/**
 * The scope is open again and needs its focus itself.
 */
export const cancelReturn = (scopeElement: Node) => {
  heirs.delete(scopeElement);
  endReturn(scopeElement);
};

/**
 * Closest closed scope around the node, the node included.
 */
const findClosedScope = (node: Node) => {
  let current: Node | null = node;

  while (current && !heirs.has(current)) {
    current = current.parentNode;
  }

  return current;
};

export const isInClosedScope = (node: Node | null) => {
  return node !== null && findClosedScope(node) !== null;
};

/**
 * Finds the element that can really take the focus. The heir may lie inside
 * another closed scope: a confirmation closes together with its form, one
 * window opens instead of another. Then the heir of that scope is taken.
 */
export const findHeir = (
  scopeElement: Node,
  passedScopes = new Set<Node>()
): HTMLElement | null => {
  passedScopes.add(scopeElement);

  const heir = heirs.get(scopeElement) ?? null;

  if (!heir || isNothingFocused(heir)) {
    return null;
  }

  const closedScope = findClosedScope(heir);

  if (closedScope) {
    return passedScopes.has(closedScope)
      ? null
      : findHeir(closedScope, passedScopes);
  }

  return heir instanceof HTMLElement && heir.isConnected ? heir : null;
};

/**
 * Element that had the focus before a scope opened. A scope that opens in place
 * of another one finds nothing focused: the old one is already removed. Then it
 * takes over the focus that the old one was about to return.
 */
export const getOpener = (focusedElement: Element | null) => {
  return isNothingFocused(focusedElement) && state.returningScope
    ? findHeir(state.returningScope)
    : focusedElement;
};
