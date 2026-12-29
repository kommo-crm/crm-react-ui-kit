/**
 * Returns the state shared by every copy of the package on the page. The first
 * call creates it.
 */
export const getGlobalState = <T extends object>(
  key: string,
  createState: () => T
): T => {
  /**
   * Each bundle has its own module scope, but `globalThis` is one.
   */
  const registry = globalThis as unknown as Record<symbol, T | undefined>;
  const symbol = Symbol.for(key);

  registry[symbol] ??= createState();

  return registry[symbol];
};
