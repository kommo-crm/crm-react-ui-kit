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
import { Content, ContentPresenceContext } from './components/Content';
import { OptionList } from './components/OptionList';
import { Footer } from './components/Footer';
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
    onOpenChange,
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

  const selected = isControlled ? valueProp : defaultValue;
  const isOpen = isOpenControlled ? isOpenProp : isOpened;

  const isFocusLeftRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /**
   * A controlled Select reports the request and waits for its parent.
   * Without a listener it leaves the event available to the enclosing layer.
   */
  const changeOpen = useCallback(
    (open: boolean, isFocusLeft: boolean) => {
      if (isDisabled || (isOpenControlled && !onOpenChange)) {
        return false;
      }

      isFocusLeftRef.current = isFocusLeft;

      if (!isOpenControlled) {
        setIsOpened(open);
      }

      onOpenChange?.(open);

      return true;
    },
    [isDisabled, isOpenControlled, onOpenChange]
  );

  const handleOpen = useCallback(
    (open: boolean) => {
      return changeOpen(open, false);
    },
    [changeOpen]
  );

  const handleFocusLeave = useCallback(() => {
    changeOpen(false, true);
  }, [changeOpen]);

  const handleFocusCapture = () => {
    isFocusLeftRef.current = false;
  };

  const isFocusLeft = useCallback(() => {
    return isFocusLeftRef.current;
  }, []);

  const handleChange = useCallback(
    (item: SelectItem) => {
      if (isDisabled) {
        return;
      }

      if (!isControlled) {
        setDefaultValue(item);
      }

      onChange(item);

      if (isOpenControlled) {
        changeOpen(false, false);
      } else {
        setIsOpened(false);
      }
    },
    [changeOpen, isControlled, isDisabled, isOpenControlled, onChange]
  );

  const handleHoveredIndexChange = useCallback((index: number) => {
    setHoveredIndex(index);
  }, []);

  return (
    <SelectProvider
      hoveredIndex={hoveredIndex}
      onHoveredIndexChange={handleHoveredIndexChange}
      onChange={handleChange}
      isOpened={isOpen}
      onOpen={handleOpen}
      onFocusLeave={handleFocusLeave}
      isFocusLeft={isFocusLeft}
      buttonRef={buttonRef}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      value={selected}
      defaultValue={defaultValue}
    >
      {/**
       * A Select inside a list box, e.g. in its footer, starts its own
       * parts: its `Select.List` is not inside a list box.
       */}
      <ContentPresenceContext.Provider value={false}>
        <div
          className={cx(s.select, themeClassName, className, {
            [s.opened]: isOpen,
          })}
          ref={ref}
          onFocusCapture={handleFocusCapture}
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
/**
 * The public names of the list box parts; their display names are
 * in `Select.parts.ts`.
 */
Select.Content = Content;
Select.Viewport = OptionList;
Select.Footer = Footer;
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
