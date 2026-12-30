import React, { type ReactElement, type ReactNode } from 'react';

interface CollectOptionGroupsParams<
  Option extends ReactElement,
  Group extends ReactElement<{ children?: ReactNode }>,
  Title extends ReactElement,
> {
  /**
   * Children of the list.
   */
  children: ReactNode;
  /**
   * Checks whether a child is an option.
   */
  isOption: (child: ReactNode) => child is Option;
  /**
   * Checks whether a child is a group of options.
   */
  isGroup: (child: ReactNode) => child is Group;
  /**
   * Checks whether a child of a group is its title.
   */
  isTitle: (child: ReactNode) => child is Title;
  /**
   * Checks whether an option is shown, e.g. matches the query.
   */
  isShown: (option: Option) => boolean;
}

export interface IndexedOption<Option extends ReactElement> {
  /**
   * Element of the option.
   */
  option: Option;
  /**
   * Position among the shown options of the whole list.
   */
  index: number;
}

export interface OptionEntry<Option extends ReactElement>
  extends IndexedOption<Option> {
  /**
   * Kind of the entry: an option without a group.
   */
  type: 'option';
  /**
   * Number of the titles above the option.
   */
  titlesAbove: number;
}

export interface GroupEntry<
  Option extends ReactElement,
  Group extends ReactElement,
  Title extends ReactElement,
> {
  /**
   * Kind of the entry: a group with its options.
   */
  type: 'group';
  /**
   * Element of the group.
   */
  group: Group;
  /**
   * Title of the group; null – the group has none.
   */
  title: Title | null;
  /**
   * Number of the titles above the options of the group, its own one included.
   */
  titlesAbove: number;
  /**
   * Shown options of the group, at least one.
   */
  options: IndexedOption<Option>[];
  /**
   * Children of the group that are neither options nor its title. A second
   * title is one of them.
   */
  rest: ReactNode[];
}

export type OptionGroupsEntry<
  Option extends ReactElement,
  Group extends ReactElement,
  Title extends ReactElement,
> = OptionEntry<Option> | GroupEntry<Option, Group, Title>;

/**
 * Splits the children of a list into options, groups of options and the rest,
 * and drops the groups without a shown option. Only a direct child is a group
 * or an option.
 */
export const collectOptionGroups = <
  Option extends ReactElement,
  Group extends ReactElement<{ children?: ReactNode }>,
  Title extends ReactElement,
>({
  children,
  isOption,
  isGroup,
  isTitle,
  isShown,
}: CollectOptionGroupsParams<Option, Group, Title>) => {
  const options: Option[] = [];
  const entries: OptionGroupsEntry<Option, Group, Title>[] = [];
  const rest: ReactNode[] = [];
  let titlesCount = 0;
  let hasGroups = false;

  const addOption = (option: Option) => {
    options.push(option);

    return { option, index: options.length - 1 };
  };

  const collectGroup = (group: Group) => {
    const groupOptions: IndexedOption<Option>[] = [];
    const groupRest: ReactNode[] = [];
    let title: Title | null = null;

    React.Children.toArray(group.props.children).forEach((child) => {
      if (isOption(child)) {
        if (isShown(child)) {
          groupOptions.push(addOption(child));
        }
      } else if (!title && isTitle(child)) {
        title = child;
      } else {
        groupRest.push(child);
      }
    });

    if (groupOptions.length > 0) {
      titlesCount += title ? 1 : 0;
      entries.push({
        type: 'group',
        group,
        title,
        titlesAbove: titlesCount,
        options: groupOptions,
        rest: groupRest,
      });
    }
  };

  React.Children.toArray(children).forEach((child) => {
    if (isGroup(child)) {
      hasGroups = true;
      collectGroup(child);
    } else if (!isOption(child)) {
      rest.push(child);
    } else if (isShown(child)) {
      entries.push({
        type: 'option',
        titlesAbove: titlesCount,
        ...addOption(child),
      });
    }
  });

  return {
    /**
     * Shown options in the order of the page, without the groups.
     */
    options,
    entries,
    rest,
    /**
     * Flag, whether the children have a group, even one that is not shown.
     */
    hasGroups,
    /**
     * Number of the titles of the shown groups.
     */
    titlesCount,
  };
};
