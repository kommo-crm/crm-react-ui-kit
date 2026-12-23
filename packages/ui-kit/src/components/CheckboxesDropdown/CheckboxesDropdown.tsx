import React, {
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { noop } from '@ui-kit/utils';
import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { SelectProvider } from '@ui-kit/components/Select/Select.context';
import { ContentPresenceContext } from '@ui-kit/components/Select/components/Content';
import { type SelectItem } from '@ui-kit/components/Select/Select.types';

import { getOptionItems } from './utils/getOptionItems';

import { getSelection } from './utils/getSelection';

import { SELECT_ALL_VALUE } from './utils/selectAllItem';

import { type CheckboxesDropdownProps } from './CheckboxesDropdown.props';
import { type CheckboxesDropdownThemeType } from './CheckboxesDropdown.themes';
import {
  CheckboxesDropdownProvider,
  DISPLAY_NAME,
} from './CheckboxesDropdown.context';

import { Control } from './components/Control';
import { CheckboxSelectAll } from './components/CheckboxSelectAll';
import { Checkbox } from './components/Checkbox';
import { Button } from './components/Button';
import { Value } from './components/Value';
import { ValueList } from './components/ValueList';
import { Arrow } from './components/Arrow';
import { ErrorMessage } from './components/ErrorMessage';
import { List } from './components/List';
import {
  Search,
  SearchClear,
  SearchIcon,
  SearchInput,
} from './components/Search';
import { Options } from './components/Options';
import { SelectAll } from './components/SelectAll';
import { Item } from './components/Item';
import { Icon } from './components/Icon';
import { Option } from './components/Option';
import { Empty, Loading, LoadingMore } from './components/Status';

import s from './CheckboxesDropdown.module.css';

type El = HTMLDivElement;

const NO_VALUE: SelectItem[] = [];

const NO_HOVERED_INDEX = -1;

/**
 * Checks that the key toggles the highlighted row: Enter in the search field
 * or in the list, Space only in the list. A field inside an option keeps
 * its keys.
 */
const isToggleKey = (event: React.KeyboardEvent) => {
  const { target, key } = event;

  if (!(target instanceof Element) || target.closest('[role="option"]')) {
    return false;
  }

  const role = target.getAttribute('role');

  if (key === KeyboardKey.ENTER) {
    return role === 'combobox' || role === 'listbox';
  }

  return key === KeyboardKey.SPACE && role === 'listbox';
};

const CheckboxesDropdownRoot = forwardRef<El, CheckboxesDropdownProps>(
  (props, ref) => {
    const {
      theme,
      value: valueProp,
      defaultValue = NO_VALUE,
      onChange = noop,
      isOpen: isOpenProp,
      isDefaultOpen = false,
      onOpenChange = noop,
      isInvalid = false,
      isDisabled = false,
      isLoading = false,
      className,
      children,
      onKeyDownCapture,
      ...rest
    } = props;

    const isControlled = 'value' in props;
    const isOpenControlled = 'isOpen' in props;

    const themeClassName =
      useThemeClassName<CheckboxesDropdownThemeType>(theme);

    const [ownValue, setOwnValue] = useState(defaultValue);
    const [ownIsOpen, setOwnIsOpen] = useState(isDefaultOpen);
    const [hoveredIndex, setHoveredIndex] = useState(NO_HOVERED_INDEX);
    const [errorId, setErrorId] = useState<string>();

    const buttonRef = useRef<HTMLButtonElement>(null);
    const keepOutsideFocus = useRef(false);

    const value = (isControlled ? valueProp : ownValue) ?? NO_VALUE;
    const isOpened = isOpenControlled ? Boolean(isOpenProp) : ownIsOpen;
    const [wasOpened, setWasOpened] = useState(isOpened);

    /**
     * Each opening starts without a highlighted row, a controlled one too:
     * the first arrow down highlights select all.
     */
    if (wasOpened !== isOpened) {
      setWasOpened(isOpened);

      if (isOpened) {
        setHoveredIndex(NO_HOVERED_INDEX);
      }
    }

    const items = useMemo(
      () => getOptionItems(children, List, Options),
      [children]
    );

    const selectedValues = useMemo(
      () => new Set(value.map((item) => item.value)),
      [value]
    );

    const selection = useMemo(
      () => getSelection(selectedValues, items),
      [selectedValues, items]
    );

    /**
     * The handlers keep their identity while the value stays the same:
     * the root renders on every highlighted row, and new handlers would
     * render every part of the closed dropdown with it.
     */
    const commit = useCallback(
      (next: SelectItem[]) => {
        if (!isControlled) {
          setOwnValue(next);
        }

        onChange(next);
      },
      [isControlled, onChange]
    );

    const handleToggleItem = useCallback(
      (item: SelectItem) => {
        if (isDisabled) {
          return;
        }

        if (selectedValues.has(item.value)) {
          commit(value.filter((selected) => selected.value !== item.value));

          return;
        }

        /**
         * The options part passes a copy of the item: the consumer gets
         * the object it passed.
         */
        const original = items.find((option) => option.value === item.value);

        commit([...value, original ?? item]);
      },
      [commit, isDisabled, items, selectedValues, value]
    );

    const handleToggleAll = useCallback(() => {
      if (isDisabled || items.length === 0) {
        return;
      }

      commit(selection === 'none' ? items : []);
    }, [commit, isDisabled, items, selection]);

    /**
     * The options part of Select calls it on Enter and on a click: the row
     * of select all comes with its own value.
     */
    const handleSelectChange = (item: SelectItem) => {
      if (item.value === SELECT_ALL_VALUE) {
        handleToggleAll();
      } else {
        handleToggleItem(item);
      }
    };

    const handleHoveredIndexChange = setHoveredIndex;

    /**
     * A held toggle key repeats: the row toggles once per press, so the
     * repeats that `isToggleKey` accepts stop before the list gets them.
     * A key the consumer prevented goes on as is.
     */
    const handleKeyDownCapture = (event: React.KeyboardEvent<El>) => {
      onKeyDownCapture?.(event);

      if (!event.defaultPrevented && event.repeat && isToggleKey(event)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const handleOpen = useCallback(
      (open: boolean) => {
        /**
         * A list opened before the dropdown got disabled still closes.
         */
        if (isDisabled && open) {
          return false;
        }

        if (open) {
          keepOutsideFocus.current = false;
        }

        if (!isOpenControlled) {
          setOwnIsOpen(open);
        }

        onOpenChange(open);

        return true;
      },
      [isDisabled, isOpenControlled, onOpenChange]
    );

    return (
      <SelectProvider
        buttonRef={buttonRef}
        keepOutsideFocus={keepOutsideFocus}
        hoveredIndex={hoveredIndex}
        onHoveredIndexChange={handleHoveredIndexChange}
        onChange={handleSelectChange}
        isOpened={isOpened}
        onOpen={handleOpen}
        isDisabled={isDisabled}
        isInvalid={isInvalid}
      >
        <CheckboxesDropdownProvider
          value={value}
          selectedValues={selectedValues}
          selection={selection}
          onToggleItem={handleToggleItem}
          onToggleAll={handleToggleAll}
          onOpen={handleOpen}
          isOpened={isOpened}
          isDisabled={isDisabled}
          isLoading={isLoading}
          isInvalid={isInvalid}
          buttonRef={buttonRef}
          keepOutsideFocus={keepOutsideFocus}
          themeClassName={themeClassName}
          errorId={errorId}
          setErrorId={setErrorId}
        >
          <ContentPresenceContext.Provider value={false}>
            <div
              {...rest}
              ref={ref}
              className={cx(s.checkboxes_dropdown, themeClassName, className)}
              onKeyDownCapture={handleKeyDownCapture}
            >
              {children}
            </div>
          </ContentPresenceContext.Provider>
        </CheckboxesDropdownProvider>
      </SelectProvider>
    );
  }
);

CheckboxesDropdownRoot.displayName = DISPLAY_NAME;

export const CheckboxesDropdown = Object.assign(CheckboxesDropdownRoot, {
  /**
   * Border of the closed dropdown with `CheckboxSelectAll` and `Button`.
   */
  Control,
  /**
   * Checkbox that shows whether none, some or all options are selected.
   * In `Control` a click selects every option or clears the selection,
   * in `SelectAll` it only shows the state of the row.
   */
  CheckboxSelectAll,
  /**
   * Checkbox of an option inside `Item`: shows whether it is selected.
   */
  Checkbox,
  /**
   * Button that opens and closes the list.
   */
  Button,
  /**
   * Text of the selection inside `Button`, rendered by a function.
   */
  Value,
  /**
   * Selected options in a column and the text about the rest.
   */
  ValueList,
  /**
   * Arrow inside `Button`; a spinner while the options load.
   */
  Arrow,
  /**
   * Error text under the control; mount it when there is an error.
   */
  ErrorMessage,
  /**
   * Panel with the search field and the options over the control.
   */
  List,
  /**
   * Search field inside `List`.
   */
  Search,
  /**
   * Decorative icon before the search input.
   */
  SearchIcon,
  /**
   * Native input of the search field.
   */
  SearchInput,
  /**
   * Button that clears the query.
   */
  SearchClear,
  /**
   * Scrollable rows: `SelectAll`, `Item` elements and `LoadingMore`.
   */
  Options,
  /**
   * First row that selects every option or clears the selection.
   */
  SelectAll,
  /**
   * Option with a checkbox.
   */
  Item,
  /**
   * Icon before the text of an option.
   */
  Icon,
  /**
   * Text of a row, cut with an ellipsis.
   */
  Option,
  /**
   * Spinner in place of the options while they load.
   */
  Loading,
  /**
   * Row shown when no option is found.
   */
  Empty,
  /**
   * Row after the options while the next portion loads.
   */
  LoadingMore,
});
