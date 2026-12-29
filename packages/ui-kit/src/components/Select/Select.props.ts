import React from 'react';

import type { SearchClear, SearchIcon, SearchInput } from './components/Search';
import type { EmptyValueItem } from './components/Item';

import { ItemProps } from './components/Item/Item.props';
import { ListProps } from './components/List/List.props';
import { OptionListProps } from './components/OptionList/OptionList.props';
import { type SelectGroupProps } from './components/Group/Group.props';
import { type SelectGroupTitleProps } from './components/GroupTitle/GroupTitle.props';
import { SelectSearchProps } from './components/Search/Search.props';
import { SelectLoadingProps } from './components/Loading/Loading.props';
import { SelectErrorProps } from './components/Error/Error.props';
import { SelectEmptyProps } from './components/Empty/Empty.props';
import { SelectLoadingMoreProps } from './components/LoadingMore/LoadingMore.props';
import { SelectItem } from './Select.types';
import { ValueProps } from './components/Value/Value.props';
import { ArrowProps } from './components/Arrow/Arrow.props';
import { ButtonProps } from './components/Button/Button';
import { SelectRootThemeType } from './Select.theme';
import { IconProps } from './components/Icon/Icon.props';
import { OptionProps } from './components/Option/Option.props';

type BaseSelectProps = {
  /**
   * The current selected value.
   */
  value?: SelectItem;
  /**
   * Default value.
   * Used for Uncontrolled Select.
   */
  defaultValue?: SelectItem;
  /**
   * Flag determining if the Select is valid.
   */
  isInvalid?: boolean;
  /**
   * Determines if the Select is disabled.
   */
  isDisabled?: boolean;
  /**
   * Value change callback.
   */
  onChange?: (item: SelectItem) => void;
};

export type SelectProps = {
  /**
   * Theme.
   */
  theme: SelectRootThemeType;
  /**
   * The current selected value.
   */
  value?: SelectItem;
  /**
   * Default value
   * Used for Uncontrolled Select.
   */
  defaultValue?: SelectItem;
  /**
   * Flag whether the select is valid.
   */
  isInvalid?: boolean;
  /**
   * Whether the Select is blocked.
   */
  isDisabled?: boolean;
  /**
   * Callback for changing the value.
   */
  onChange?: (item: SelectItem) => void;
  /**
   * Called when the list asks to open or to close: a click on the button,
   * a selection, the keys, a click outside, the focus leaving a list with
   * a search field or other parts. It is called in both modes; with `isOpen`
   * the list changes only when the parent passes a new value.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Custom classes for styling.
   */
  className?: string;
  /**
   * Child elements, Select components.
   */
  children?: React.ReactNode;
  /**
   * Flag whether the list is open, when it is stored by the parent:
   * `onOpenChange` tells when to change it.
   */
  isOpen?: boolean;
  /**
   * Flag whether the list is initially open.
   */
  isDefaultOpen?: boolean;
};

export type SelectContextProps = BaseSelectProps & {
  /**
   * Button of this Select. It gets the focus back when the list closes,
   * a list that opens up is aligned with it, and a press on it is not
   * an outside press.
   */
  buttonRef: React.RefObject<HTMLButtonElement>;
  /**
   * Element that a list that opens up is aligned with, in place of the
   * button: the border of a dropdown whose button takes only part of it.
   */
  anchorRef?: React.RefObject<HTMLElement>;
  /**
   * Set when focus has already moved outside the search panel.
   */
  keepOutsideFocus: React.MutableRefObject<boolean>;
  /**
   * Callback for the opening.
   */
  onOpen: (isOpen: boolean) => boolean;
  /**
   * A callback for changing the selected element.
   */
  onHoveredIndexChange: (index: number) => void;
  /**
   * The index of the selected element.
   */
  hoveredIndex: number;
  /**
   * Flag whether the list is open.
   */
  isOpened: boolean;
};

export type SelectType = React.ForwardRefExoticComponent<
  SelectProps & React.RefAttributes<HTMLDivElement>
> & {
  /**
   * Dropdown with direct items or composed with a search field and options.
   */
  List: React.ForwardRefExoticComponent<
    ListProps & React.RefAttributes<HTMLUListElement>
  >;
  /**
   * Options component inside the list box: the options under the scroll bar.
   */
  Options: React.ForwardRefExoticComponent<
    OptionListProps & React.RefAttributes<HTMLUListElement>
  >;
  /**
   * Named group of options, a direct child of `Select.Options`.
   */
  Group: React.ForwardRefExoticComponent<
    SelectGroupProps & React.RefAttributes<HTMLLIElement>
  >;
  /**
   * Title of a group, a direct child of `Select.Group`. A click on it scrolls
   * the list to the group; `stickyTitles` of `Select.Options` pins it.
   */
  GroupTitle: React.ForwardRefExoticComponent<
    SelectGroupTitleProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Search field inside the list box: applies the query to the options.
   */
  Search: React.ForwardRefExoticComponent<
    SelectSearchProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Decorative icon before the search input.
   */
  SearchIcon: typeof SearchIcon;
  /**
   * Native input that owns the query and combobox focus.
   */
  SearchInput: typeof SearchInput;
  /**
   * Button that clears the query and returns focus to the input.
   */
  SearchClear: typeof SearchClear;
  /**
   * Selectable empty value with grey text, visible while the query is empty.
   */
  EmptyValueItem: typeof EmptyValueItem;
  /**
   * Part inside the list box in place of the options while they load.
   */
  Loading: React.ForwardRefExoticComponent<
    SelectLoadingProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Row of a load error inside the list box; the options are hidden.
   */
  Error: React.ForwardRefExoticComponent<
    SelectErrorProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Row inside the list box shown when no option is shown. It counts
   * the options of `Select.Options`: without `Select.Options` in the list
   * box it shows nothing.
   */
  Empty: React.ForwardRefExoticComponent<
    SelectEmptyProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Row after the options while the next portion loads.
   */
  LoadingMore: React.ForwardRefExoticComponent<
    SelectLoadingMoreProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Button component.
   */
  Button: React.ForwardRefExoticComponent<ButtonProps>;
  /**
   * ItemRoot component.
   */
  Item: React.ForwardRefExoticComponent<ItemProps>;
  /**
   * Root component.
   */
  Root: React.ForwardRefExoticComponent<
    SelectProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Value component.
   */
  Value: React.ForwardRefExoticComponent<ValueProps>;
  /**
   * Arrow component.
   */
  Arrow: React.ForwardRefExoticComponent<ArrowProps>;
  /**
   * Icon component.
   */
  Icon: React.ForwardRefExoticComponent<IconProps>;
  /**
   * Option component.
   */
  Option: React.ForwardRefExoticComponent<OptionProps>;
};
