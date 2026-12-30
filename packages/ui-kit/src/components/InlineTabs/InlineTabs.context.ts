import { createContext } from 'react';

export interface InlineTabsContextValue {
  /**
   * Selected value in both controlled and uncontrolled modes.
   */
  value: string | undefined;
  /**
   * Selects a tab the same way as a click on its trigger.
   */
  select: (value: string) => void;
}

export const InlineTabsContext = createContext<InlineTabsContextValue>({
  value: undefined,
  select: () => undefined,
});
