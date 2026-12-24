import React, { forwardRef } from 'react';

import { ListFooterProps } from './ListFooter.props';

const DISPLAY_NAME = 'Select.ListFooter';

type D = HTMLDivElement;

/**
 * Content of `Select.List` under the items. It is not an item:
 * the keyboard skips it, and it stays in place while the items scroll.
 */
export const ListFooter = forwardRef<D, ListFooterProps>((props, ref) => {
  const { children, ...rest } = props;

  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
});

ListFooter.displayName = DISPLAY_NAME;
