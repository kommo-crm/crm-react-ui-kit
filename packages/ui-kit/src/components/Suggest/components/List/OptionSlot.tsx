import React, { memo, type ReactElement, useMemo } from 'react';

import { getOptionId } from '../../Suggest.context';
import { type ItemSlot, ItemSlotContext } from '../Item';

interface OptionSlotProps
  extends Pick<ItemSlot, 'isActive' | 'isSelected' | 'highlight'> {
  /**
   * Position among the shown options.
   */
  index: number;
  /**
   * Id of the `ul` with the options.
   */
  listId: string;
  /**
   * Selects an option by its position.
   */
  select: (index: number) => void;
  /**
   * Highlights an option by its position.
   */
  setActiveIndex: (index: number) => void;
  /**
   * Element of the option.
   */
  children: ReactElement;
}

/**
 * Tells an option its place and state. An option renders again only when its
 * own ones change: the arrows do not render the whole list.
 */
export const OptionSlot = memo((props: OptionSlotProps) => {
  const {
    index,
    listId,
    isActive,
    isSelected,
    highlight,
    select,
    setActiveIndex,
    children,
  } = props;

  const slot = useMemo<ItemSlot>(
    () => ({
      id: getOptionId(listId, index),
      isActive,
      isSelected,
      highlight,
      onSelect: () => select(index),
      onHover: () => setActiveIndex(index),
    }),
    [index, listId, isActive, isSelected, highlight, select, setActiveIndex]
  );

  return (
    <ItemSlotContext.Provider value={slot}>{children}</ItemSlotContext.Provider>
  );
});

OptionSlot.displayName = 'Suggest.OptionSlot';
