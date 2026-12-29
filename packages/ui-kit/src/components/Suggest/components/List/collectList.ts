import { isValidElement, type ReactElement, type ReactNode } from 'react';

/**
 * An option is recognized the way `Select` does it: by the prop `item`.
 */
import {
  isOption,
  type OptionElement,
} from '@ui-kit/components/Select/utils/isOption';

import {
  collectOptionGroups,
  type OptionGroupsEntry,
} from '@ui-kit/lib/optionGroups';

import { type SuggestItem } from '../../Suggest.types';

import { SuggestEmpty } from '../Empty';
import { SuggestError } from '../Error';
import { type GroupProps, SuggestGroup } from '../Group';
import { type GroupTitleProps, SuggestGroupTitle } from '../GroupTitle';
import { SuggestLoadingMore } from '../LoadingMore';

type GroupElement = ReactElement<GroupProps>;

export type ListEntry = OptionGroupsEntry<OptionElement, GroupElement> & {
  /**
   * Title of a group; null – the entry is an option or a group without a title.
   */
  title: ReactElement<GroupTitleProps> | null;
  /**
   * Number of the titles above the options of the entry, its own one included.
   */
  titlesAbove: number;
};

const isGroup = (child: ReactNode): child is GroupElement =>
  isValidElement(child) && child.type === SuggestGroup;

const isGroupTitle = (
  child: ReactNode
): child is ReactElement<GroupTitleProps> =>
  isValidElement(child) && child.type === SuggestGroupTitle;

/**
 * Splits the children of the list into options, groups with their titles and
 * rows. `matches` checks an option for the query; null – all options are shown.
 */
export const collectList = (
  children: ReactNode,
  matches: ((item: SuggestItem) => boolean) | null
) => {
  let totalCount = 0;

  const {
    entries: collected,
    options,
    rest,
  } = collectOptionGroups({
    children,
    isOption,
    isGroup,
    isShown: (option: OptionElement) => {
      totalCount += 1;

      return !matches || matches(option.props.item);
    },
  });

  let titlesCount = 0;

  const entries = collected.map((entry): ListEntry => {
    const title =
      (entry.type === 'group' && entry.rest.find(isGroupTitle)) || null;

    if (title) {
      titlesCount += 1;
    }

    return { ...entry, title, titlesAbove: titlesCount };
  });

  const findRow = (part: unknown) =>
    rest.find((child) => isValidElement(child) && child.type === part) ?? null;

  return {
    entries,
    /**
     * Shown options in the order of the page, without the groups.
     */
    items: options.map((option) => option.props.item),
    /**
     * Number of the options, with the ones that do not match.
     */
    totalCount,
    titlesCount,
    emptyRow: findRow(SuggestEmpty),
    errorRow: findRow(SuggestError),
    loadingMoreRow: findRow(SuggestLoadingMore),
  };
};
