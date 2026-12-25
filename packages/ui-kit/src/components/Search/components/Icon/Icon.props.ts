import type React from 'react';

export interface IconProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Icon in place of the kit magnifier.
   */
  children?: React.ReactNode;
}
