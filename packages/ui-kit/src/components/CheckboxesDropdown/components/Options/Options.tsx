import React, { forwardRef, useContext, useMemo } from 'react';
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
import { SelectAllItem } from '../SelectAllItem/SelectAllItem';

import s from './CheckboxesDropdownOptions.module.css';

type El = HTMLUListElement;

/**
 * Props of the options. `ref`, `className` and the rest of the props go
 * to the `ul` with the rows inside the scrollable area. Without a search
 * field the `ul` is a focused listbox: name it with `aria-label`.
 */
export type OptionsProps = Omit<
  OptionListProps,
  'children' | 'stickyTitles'
> & {
  /**
   * `CheckboxesDropdown.SelectAllItem`, then `CheckboxesDropdown.Item`
   * elements, then other content such as `CheckboxesDropdown.LoadingMore`.
   * A direct child with the prop `item` is an option.
   */
  children: React.ReactNode;
};

const DISPLAY_NAME = 'CheckboxesDropdown.Options';

/**
 * Carries the item of the select all row: the Select options part takes
 * a direct child with `item` for an option, so the row is navigated
 * and chosen as the first option. If Select stops reading `item` of a child,
 * the row drops out of the keyboard navigation.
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
 * Relies on the private search state of Select: if its fields change, the
 * panel without a field loses the listbox or filters the options.
 */
const NO_SEARCH: SelectSearchState = {
  query: '',
  listQuery: '',
  isPending: false,
  filter: null,
};

const isSelectAllRow = (
  row: React.ReactNode
): row is React.ReactElement<{ item?: SelectItem }> =>
  React.isValidElement(row) && row.type === SelectAllItem;

export const Options = forwardRef<El, OptionsProps>((props, ref) => {
  const { children, className, ...rest } = props;

  const searchState = useContext(SelectSearchStateContext);
  const { optionsCount } = useContext(SelectStatusContext);
  const { hoveredIndex } = useSelectContext(DISPLAY_NAME);
  const { listId } = useContentPart(DISPLAY_NAME);

  /**
   * The row set follows the query of the options shown: with `filter={null}`
   * it changes when `onSearch` gets the query, as the highlight does.
   */
  const hasQuery = Boolean(searchState?.listQuery);

  /**
   * Without a search field the listbox holds the focus and points
   * to the highlighted row itself. Relies on the id scheme of the Select
   * options: if it changes, the screen reader no longer hears the row.
   */
  const activeDescendant =
    searchState === null &&
    optionsCount !== null &&
    hoveredIndex >= 0 &&
    hoveredIndex < optionsCount
      ? getOptionId(listId, hoveredIndex)
      : undefined;

  /**
   * The select all row is navigated and chosen as the first option. With
   * a query or without options it is gone: it acts on all options.
   * The rows keep their identity between highlights, so the Select options
   * part does not walk them again on every arrow key.
   */
  const shownRows = useMemo(() => {
    const rows = React.Children.toArray(children);
    const isSelectAllShown = !hasQuery && rows.some(isOption);

    return rows
      .filter((row) => isSelectAllShown || !isSelectAllRow(row))
      .map((row) =>
        isSelectAllRow(row) ? (
          <SelectAllSlot key={row.key} item={SELECT_ALL_ITEM}>
            {row}
          </SelectAllSlot>
        ) : (
          row
        )
      );
  }, [children, hasQuery]);

  return (
    <SelectSearchStateContext.Provider value={searchState ?? NO_SEARCH}>
      <OptionList
        aria-activedescendant={activeDescendant}
        {...rest}
        /**
         * The dropdown has no groups: drops a value that gets past the types,
         * e.g. from a spread object.
         */
        stickyTitles={undefined}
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
