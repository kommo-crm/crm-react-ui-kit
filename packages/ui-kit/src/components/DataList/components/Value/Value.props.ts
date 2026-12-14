import type React from 'react';

type HTMLDivAttributes = React.HTMLAttributes<HTMLDivElement>;

export interface ValueProps extends HTMLDivAttributes {
  /**
   * Any content: text, control, badge.
   */
  children?: React.ReactNode;
}
