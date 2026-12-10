import type React from 'react';

type HTMLElementAttributes = React.HTMLAttributes<HTMLElement>;

export interface ValueProps extends HTMLElementAttributes {
  /**
   * Any content: text, control, badge.
   */
  children?: React.ReactNode;
}
