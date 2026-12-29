import React, { forwardRef, useCallback, useRef, useState } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { noop } from '@ui-kit/utils';

import { SelectProps, SelectType } from './Select.props';
import { DISPLAY_NAME, SelectProvider } from './Select.context';
import { SelectItem } from './Select.types';

import { Button } from './components/Button';
import { EmptyValueItem, Item } from './components/Item';
import { List } from './components/List';
import { ContentPresenceContext } from './components/Content';
import { OptionList } from './components/OptionList';
import { SelectGroup } from './components/Group';
import { SelectGroupTitle } from './components/GroupTitle';
import {
  SearchClear,
  SearchIcon,
  SearchInput,
  SelectSearch,
} from './components/Search';
import { SelectLoading } from './components/Loading';
import { SelectError } from './components/Error';
import { SelectEmpty } from './components/Empty';
import { SelectLoadingMore } from './components/LoadingMore';

import { Value } from './components/Value/Value';
import { Arrow } from './components/Arrow/Arrow';

import { SelectRootThemeType } from './Select.theme';

import { Icon } from './components/Icon/Icon';

import Option from './components/Option/Option';

import s from './Select.module.css';

type D = HTMLDivElement;

const BASE_HOVER_INDEX = -1;

export const Select = forwardRef<D, SelectProps>((props, ref) => {
  const {
    theme,
    value: valueProp,
    defaultValue: defaultValueProp,
    onChange = noop,
    onOpenChange = noop,
    className,
    children,
    isDisabled = false,
    isOpen: isOpenProp = false,
    isDefaultOpen = false,
    isInvalid = false,
  } = props;

  const isControlled = 'value' in props;
  const isOpenControlled = 'isOpen' in props;

  const themeClassName = useThemeClassName<SelectRootThemeType>(theme);

  const [isOpened, setIsOpened] = useState(isDefaultOpen);
  const [hoveredIndex, setHoveredIndex] = useState(BASE_HOVER_INDEX);
  const [defaultValue, setDefaultValue] = useState(defaultValueProp);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const keepOutsideFocus = useRef(false);

  const selected = isControlled ? valueProp : defaultValue;
  const isOpen = isOpenControlled ? isOpenProp : isOpened;

  const handleOpen = useCallback(
    (open: boolean) => {
      /**
       * A list opened before the Select got disabled still closes.
       */
      if (isDisabled && open) {
        return false;
      }

      if (open) {
        keepOutsideFocus.current = false;
      }

      if (!isOpenControlled) {
        setIsOpened(open);
      }

      onOpenChange(open);

      return true;
    },
    [isDisabled, isOpenControlled, onOpenChange]
  );

  const handleChange = useCallback(
    (item: SelectItem) => {
      if (!isControlled) {
        setDefaultValue(item);
      }

      onChange(item);
      handleOpen(false);
    },
    [handleOpen, isControlled, onChange]
  );

  const handleHoveredIndexChange = useCallback((index: number) => {
    setHoveredIndex(index);
  }, []);

  return (
    <SelectProvider
      buttonRef={buttonRef}
      keepOutsideFocus={keepOutsideFocus}
      hoveredIndex={hoveredIndex}
      onHoveredIndexChange={handleHoveredIndexChange}
      onChange={handleChange}
      isOpened={isOpen}
      onOpen={handleOpen}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      value={selected}
      defaultValue={defaultValue}
    >
      <ContentPresenceContext.Provider value={false}>
        <div
          className={cx(s.select, themeClassName, className, {
            [s.opened]: isOpen,
          })}
          ref={ref}
        >
          {children}
        </div>
      </ContentPresenceContext.Provider>
    </SelectProvider>
  );
}) as SelectType;

Select.displayName = DISPLAY_NAME;

Select.Root = Select;
Select.List = List;
Select.Options = OptionList;
Select.Group = SelectGroup;
Select.GroupTitle = SelectGroupTitle;
Select.Search = SelectSearch;
Select.SearchIcon = SearchIcon;
Select.SearchInput = SearchInput;
Select.SearchClear = SearchClear;
Select.EmptyValueItem = EmptyValueItem;
Select.Loading = SelectLoading;
Select.Error = SelectError;
Select.Empty = SelectEmpty;
Select.LoadingMore = SelectLoadingMore;
Select.Item = Item;
Select.Button = Button;
Select.Value = Value;
Select.Arrow = Arrow;
Select.Icon = Icon;
Select.Option = Option;
