import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { DropdownListTheme as ListTheme } from '@ui-kit/components/DropdownList';

import {
  Select,
  SelectArrowTheme,
  SelectItemTheme,
  SelectRootTheme,
  SelectSearchTheme,
  SelectSearchInputTheme,
} from '..';
import { SelectItem } from '../Select.types';

const textItems: SelectItem[] = [
  { value: 'option1', option: 'Option 1' },
  { value: 'option2', option: 'Option 2' },
  { value: 'option3', option: 'Option 3' },
];

const jsxItems: SelectItem[] = [
  {
    value: 'option1',
    option: (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        Option 1
        <span
          style={{
            display: 'inline-block',
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: '#ff3b30',
          }}
        />
      </div>
    ),
    title: 'Option 1',
  },
  {
    value: 'option2',
    option: (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        Option 2
        <span
          style={{
            display: 'inline-block',
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: '#34c759',
          }}
        />
      </div>
    ),
    title: 'Option 2',
  },
  {
    value: 'option3',
    option: (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        Option 3
        <span
          style={{
            display: 'inline-block',
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: '#007aff',
          }}
        />
      </div>
    ),
    title: 'Option 3',
  },
];

export interface SelectTestProps {
  isDisabled?: boolean;
  isInvalid?: boolean;
  isDefaultOpen?: boolean;
  defaultValue?: SelectItem;
  useHeightWrapper?: boolean;
}

const SelectPlayground = ({
  appearance,
  props,
  items,
}: ComponentPlaygroundProps<SelectTestProps> & { items: SelectItem[] }) => (
  <ComponentPlayground<SelectTestProps> appearance={appearance} props={props}>
    {({ useHeightWrapper, ...selectProps }) => {
      const content = (
        <>
          <Select.Button theme={SelectButtonLightTheme} key="button">
            <Select.Value placeholder="Select option" />
            <Select.Arrow theme={SelectArrowTheme} />
          </Select.Button>
          <Select.List key="list" theme={ListTheme} className="select-popup">
            {items.map((item, index) => (
              <Select.Item
                theme={SelectItemTheme}
                key={item.value}
                item={item}
                index={index}
              />
            ))}
          </Select.List>
        </>
      );

      return (
        <div style={{ margin: '0 20px' }}>
          <Select {...selectProps} theme={SelectRootTheme}>
            {useHeightWrapper ? (
              <div style={{ height: '110px' }}>{content}</div>
            ) : (
              content
            )}
          </Select>
        </div>
      );
    }}
  </ComponentPlayground>
);

export const SelectPlaygroundItem = (
  props: ComponentPlaygroundProps<SelectTestProps>
) => <SelectPlayground {...props} items={textItems} />;

export const SelectPlaygroundItemWithJsxOptions = (
  props: ComponentPlaygroundProps<SelectTestProps>
) => <SelectPlayground {...props} items={jsxItems} />;

export const SelectScrollablePlayground = (
  props: ComponentPlaygroundProps<SelectTestProps>
) => (
  <SelectPlayground
    {...props}
    items={Array.from({ length: 30 }, (_, index) => ({
      value: String(index),
      option: `Option ${index + 1}`,
    }))}
  />
);

export const SelectPlacementPlayground = ({
  appearance,
  isClipped,
  isHidden,
  isScrollable,
  props = {},
}: Pick<ComponentPlaygroundProps<SelectTestProps>, 'appearance'> & {
  isClipped?: boolean;
  isHidden?: boolean;
  isScrollable?: boolean;
  props?: SelectTestProps;
}) => {
  const Playground = isScrollable
    ? SelectScrollablePlayground
    : SelectPlaygroundItem;

  return (
    <div
      data-testid="bounds"
      style={{
        ...(isClipped && {
          height: isScrollable ? 320 : 220,
          overflow: 'auto',
        }),
        ...(isHidden && { display: 'none' }),
      }}
    >
      <div style={{ height: 158 }} />
      <Playground appearance={appearance} props={props} />
      <div style={{ height: 450 }} />
    </div>
  );
};

/**
 * Select with a text field inside the button. The consumer opens the list and
 * moves the focus to the field.
 */
export const SelectFieldPlayground = ({
  appearance,
  isFieldAlwaysShown,
  isListShownOnInput = false,
}: Pick<ComponentPlaygroundProps<SelectTestProps>, 'appearance'> & {
  isFieldAlwaysShown: boolean;
  /**
   * Flag whether the open list stays hidden until the field has a value.
   */
  isListShownOnInput?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState('');
  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      fieldRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <ComponentPlayground appearance={appearance} props={{}}>
      {() => (
        <Select theme={SelectRootTheme} isOpen={isOpen}>
          <Select.Button
            theme={SelectButtonLightTheme}
            onClick={() => setIsOpen(true)}
          >
            {isOpen || isFieldAlwaysShown ? (
              <input
                ref={fieldRef}
                data-testid="field"
                aria-label="Option name"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                  event.stopPropagation();

                  if (event.key === 'ArrowDown') {
                    setIsOpen(true);
                  }
                }}
              />
            ) : null}
            <Select.Value placeholder="Select option" />
          </Select.Button>
          {isListShownOnInput && !value ? (
            <style>{'.select-popup { display: none; }'}</style>
          ) : null}
          <Select.List theme={ListTheme} className="select-popup">
            {textItems.map((item, index) => (
              <Select.Item
                theme={SelectItemTheme}
                key={item.value}
                item={item}
                index={index}
              />
            ))}
          </Select.List>
        </Select>
      )}
    </ComponentPlayground>
  );
};

export interface SelectGeometryProps {
  /**
   * Value of `--crm-ui-kit-list-top`.
   */
  listTop?: string;
  /**
   * CSS of the list, the way a consumer styles it through `className`.
   */
  listStyles?: string;
  /**
   * CSS of the Select root.
   */
  rootStyles?: string;
  /**
   * CSS of the parent of the Select.
   */
  parentStyles?: string;
  /**
   * Distance from the top of the page to the Select.
   */
  spaceAbove?: number;
  /**
   * Height of the content between the top of the Select and its button.
   */
  contentAbove?: number;
  /**
   * Height of the content between the button and the bottom of the Select.
   */
  contentBelow?: number;
  /**
   * Element that the list is rendered into: one next to the Select, the parent
   * of the Select or the body. By default the list stays inside the Select.
   */
  container?: 'sibling' | 'parent' | 'body';
  /**
   * Flag that puts a search field above the options of the list.
   */
  isSearchable?: boolean;
}

export const SelectGeometryPlayground = ({
  appearance,
  listTop = '0px',
  listStyles = '',
  rootStyles = '',
  parentStyles = '',
  spaceAbove = 200,
  contentAbove = 0,
  contentBelow = 0,
  container,
  isSearchable,
}: Pick<ComponentPlaygroundProps<SelectTestProps>, 'appearance'> &
  SelectGeometryProps) => {
  const [sibling, setSibling] = useState<HTMLDivElement | null>(null);
  const [parent, setParent] = useState<HTMLDivElement | null>(null);

  const listTheme = useMemo(
    () => ({ ...ListTheme, '--crm-ui-kit-list-top': listTop }),
    [listTop]
  );

  return (
    <ComponentPlayground appearance={appearance} props={{}}>
      {() => (
        <>
          <style>
            {`.select-popup { ${listStyles} }
              .select-root { ${rootStyles} }
              .select-parent { ${parentStyles} }`}
          </style>
          <div style={{ height: spaceAbove }} />
          <div
            ref={setParent}
            className="select-parent"
            data-testid="parent"
            style={{ margin: '0 20px' }}
          >
            <Select theme={SelectRootTheme} className="select-root">
              <div style={{ height: contentAbove }} />
              <Select.Button theme={SelectButtonLightTheme}>
                <Select.Value placeholder="Select option" />
                <Select.Arrow theme={SelectArrowTheme} />
              </Select.Button>
              <Select.List
                theme={listTheme}
                className="select-popup"
                container={
                  container &&
                  { sibling, parent, body: document.body }[container]
                }
              >
                {isSearchable ? (
                  <>
                    <Select.Search theme={SelectSearchTheme}>
                      <Select.SearchInput
                        theme={SelectSearchInputTheme}
                        aria-label="Search"
                      />
                    </Select.Search>
                    <Select.Options>
                      {textItems.map((item) => (
                        <Select.Item
                          theme={SelectItemTheme}
                          key={item.value}
                          item={item}
                        />
                      ))}
                    </Select.Options>
                  </>
                ) : (
                  textItems.map((item, index) => (
                    <Select.Item
                      theme={SelectItemTheme}
                      key={item.value}
                      item={item}
                      index={index}
                    />
                  ))
                )}
              </Select.List>
              <div style={{ height: contentBelow }} />
            </Select>
            <div
              ref={setSibling}
              data-testid="sibling"
              style={{
                position: 'relative',
                height: container === 'sibling' ? 40 : 0,
              }}
            />
          </div>
          <div style={{ height: 450 }} />
        </>
      )}
    </ComponentPlayground>
  );
};
