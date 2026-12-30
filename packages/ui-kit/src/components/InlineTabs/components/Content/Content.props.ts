import type React from 'react';

export interface ContentProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Value of the tab the panel belongs to.
   */
  value: string;
  /**
   * Content of the panel.
   */
  children: React.ReactNode;
}
