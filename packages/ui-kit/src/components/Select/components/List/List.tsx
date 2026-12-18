import React, { forwardRef, useContext } from 'react';

import { useSelectContext } from '../../Select.context';

import { CONTENT_DISPLAY_NAME, OPTIONS_DISPLAY_NAME } from '../../Select.parts';

import { Content, ContentPresenceContext } from '../Content';

import { OptionList } from '../OptionList';

import { ListProps } from './List.props';

type L = HTMLUListElement;

const DISPLAY_NAME = 'Select.List';

export const List = forwardRef<L, ListProps>((props, ref) => {
  const { container, children, theme, className } = props;

  useSelectContext(DISPLAY_NAME);

  /**
   * A list box inside a list box would draw a second border and run
   * a second placement, so the part fails like a part outside its root.
   */
  if (useContext(ContentPresenceContext)) {
    throw new Error(
      `\`${DISPLAY_NAME}\` renders a list box of its own. Inside \`${CONTENT_DISPLAY_NAME}\` use \`${OPTIONS_DISPLAY_NAME}\`.`
    );
  }

  return (
    <Content theme={theme} container={container} className={className}>
      <OptionList ref={ref}>{children}</OptionList>
    </Content>
  );
});

List.displayName = DISPLAY_NAME;
