import type React from 'react';

type HTMLAttributes = React.HTMLAttributes<HTMLElement>;

export interface ValueProps extends HTMLAttributes {
  /**
   * Any content: text, control, badge.
   */
  children?: React.ReactNode;
}
