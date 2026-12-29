import React, { type ReactElement, type ReactNode } from 'react';

import { type OptionGroupsEntry } from '@ui-kit/lib/optionGroups';

import { SelectGroupTitle, type SelectGroupTitleProps } from '../../GroupTitle';

interface PlacedGroup {
  /**
   * Title of the group; null – the group has none.
   */
  title: ReactElement<SelectGroupTitleProps> | null;
  /**
   * Number of the titles above the group.
   */
  titleIndex: number;
  /**
   * Children of the group that are neither options nor its title.
   */
  rest: ReactNode[];
}

const isGroupTitle = (
  child: ReactNode
): child is ReactElement<SelectGroupTitleProps> =>
  React.isValidElement(child) && child.type === SelectGroupTitle;

/**
 * Takes the titles out of the other children of the shown groups and counts
 * them. Returns the groups in their order, the number of the titles and their
 * CSS height, the same for the whole list. A second title of a group stays
 * among the other children.
 */
export const placeGroupTitles = (
  entries: OptionGroupsEntry<ReactElement, ReactElement>[]
) => {
  const groups: PlacedGroup[] = [];
  const titles: ReactElement<SelectGroupTitleProps>[] = [];

  entries.forEach((entry) => {
    if (entry.type === 'group') {
      const title = entry.rest.find(isGroupTitle) ?? null;

      groups.push({
        title,
        titleIndex: titles.length,
        rest: entry.rest.filter((child) => child !== title),
      });

      if (title) {
        titles.push(title);
      }
    }
  });

  return {
    groups,
    titlesCount: titles.length,
    titleHeight:
      titles[0]?.props.theme['--crm-ui-kit-select-group-title-height'],
  };
};
