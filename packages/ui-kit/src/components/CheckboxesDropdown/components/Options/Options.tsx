import React, { forwardRef, useContext } from 'react';
import cx from 'classnames';

import { OptionList } from '@ui-kit/components/Select/components/OptionList';
import { type OptionListProps } from '@ui-kit/components/Select/components/OptionList/OptionList.props';
import {
  getOptionId,
  type SelectSearchState,
  SelectSearchStateContext,
  SelectStatusContext,
} from '@ui-kit/components/Select/components/Content/Content.context';
import { useContentPart } from '@ui-kit/components/Select/components/Content/hooks/useContentPart/useContentPart';
import { useSelectContext } from '@ui-kit/components/Select/Select.context';
import { isOption } from '@ui-kit/components/Select/utils/isOption';
import { type SelectItem } from '@ui-kit/components/Select/Select.types';

import { SELECT_ALL_ITEM } from '../../utils/selectAllItem';
import { SelectAll } from '../SelectAll/SelectAll';

import s from './CheckboxesDropdownOptions.module.css';

type El = HTMLUListElement;

/**
 * Props of the options. `ref`, `className` and the rest of the props go
 * to the `ul` with the rows inside the scrollable area.
 */
export type OptionsProps = Omit<OptionListProps, 'children'> & {
  /**
   * `CheckboxesDropdown.SelectAll`, then `CheckboxesDropdown.Item`
   * elements, then other content such as `CheckboxesDropdown.LoadingMore`.
   * A direct child with the prop `item` is an option.
   */
  children: React.ReactNode;
};

const DISPLAY_NAME = 'CheckboxesDropdown.Options';

/**
 * Carries the item of the select all row: the Select options part takes
 * a direct child with `item` for an option, so the row is navigated
 * and chosen as the first option.
 */
const SelectAllSlot = ({
  children,
}: {
  item: SelectItem;
  children: React.ReactNode;
}) => children;

/**
 * Search state of a panel without a search field: the Select options part
 * then renders a listbox of options, as with a field, and shows them all.
 */
const NO_SEARCH: SelectSearchState = { query: '', filter: null };

export const Options = forwardRef<El, OptionsProps>((props, ref) => {
  const { children, className, ...rest } = props;

  const searchState = useContext(SelectSearchStateContext);
  const { optionsCount } = useContext(SelectStatusContext);
  const { hoveredIndex } = useSelectContext(DISPLAY_NAME);
  const { listId } = useContentPart(DISPLAY_NAME);

  const hasQuery = Boolean(searchState?.query);

  /**
   * Without a search field the listbox holds the focus and points
   * to the highlighted row itself.
   */
  const activeDescendant =
    searchState === null &&
    optionsCount !== null &&
    hoveredIndex >= 0 &&
    hoveredIndex < optionsCount
      ? getOptionId(listId, hoveredIndex)
      : undefined;

  const rows = React.Children.toArray(children);
  const hasItems = rows.some(isOption);

  /**
   * The select all row is navigated and chosen as the first option. With
   * a query or without options it is gone: it acts on all options.
   */
  const shownRows = rows.flatMap<React.ReactNode>((row) => {
    if (
      React.isValidElement<{ item?: SelectItem }>(row) &&
      row.type === SelectAll
    ) {
      return hasQuery || !hasItems
        ? []
        : [
            <SelectAllSlot key={row.key} item={SELECT_ALL_ITEM}>
              {row}
            </SelectAllSlot>,
          ];
    }

    return [row];
  });

  return (
    <SelectSearchStateContext.Provider value={searchState ?? NO_SEARCH}>
      <OptionList
        aria-activedescendant={activeDescendant}
        {...rest}
        ref={ref}
        className={cx(s.options, className)}
        aria-multiselectable
      >
        {shownRows}
      </OptionList>
    </SelectSearchStateContext.Provider>
  );
});

Options.displayName = DISPLAY_NAME;
