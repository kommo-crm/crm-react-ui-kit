import React from 'react';

import type { SearchClear, SearchIcon, SearchInput } from './components/Search';
import type { EmptyValueItem } from './components/Item';

import { ItemProps } from './components/Item/Item.props';
import { ListProps } from './components/List/List.props';
import { ContentProps } from './components/Content/Content.props';
import { OptionListProps } from './components/OptionList/OptionList.props';
import { FooterProps } from './components/Footer/Footer.props';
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
   * Reports a request to open or close the list. With `isOpen`, the parent
   * applies the request by updating the prop. Selecting an option in a
   * controlled list also requests a close.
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
   * Controls whether the list is open.
   */
  isOpen?: boolean;
  /**
   * Flag whether the list is initially open.
   */
  isDefaultOpen?: boolean;
};

export type SelectContextProps = BaseSelectProps & {
  /**
   * Requests an open state change and returns whether the event was handled.
   */
  onOpen: (isOpen: boolean) => boolean;
  /**
   * The trigger handles its own clicks, including when it keeps the list open.
   */
  buttonRef: React.RefObject<HTMLButtonElement>;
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
  /**
   * Callback on the focus leaving the list for an element outside it:
   * closes the list and leaves the focus on that element.
   */
  onFocusLeave: () => void;
  /**
   * Checks whether the list has closed because the focus left it.
   */
  isFocusLeft: () => boolean;
};

export type SelectType = React.ForwardRefExoticComponent<
  SelectProps & React.RefAttributes<HTMLDivElement>
> & {
  /**
   * List component.
   */
  List: React.ForwardRefExoticComponent<ListProps>;
  /**
   * List box component: the border, the portal, the placement and
   * the closing on a click outside or a focus leave.
   */
  Content: React.ForwardRefExoticComponent<
    ContentProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Options component inside the list box: the options under the scroll bar.
   */
  Viewport: React.ForwardRefExoticComponent<
    OptionListProps & React.RefAttributes<HTMLUListElement>
  >;
  /**
   * Footer component inside the list box: the content under the options.
   */
  Footer: React.ForwardRefExoticComponent<
    FooterProps & React.RefAttributes<HTMLDivElement>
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
   * Selectable empty value, visible while the applied query is empty.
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
   * Row inside the list box shown when no option is shown.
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
