import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { DropdownListTheme as ListTheme } from '@ui-kit/components/DropdownList';

import { Select, SelectArrowTheme, SelectItemTheme, SelectRootTheme } from '..';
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
  isOpenedToTop?: boolean;
  hasFooter?: boolean;
}

interface SelectContentProps {
  items: SelectItem[];
  hasFooter?: boolean;
}

/**
 * Three copies overflow the list max-height,
 * so the items scroll while the footer stays under them.
 */
const repeatItems = (items: SelectItem[]): SelectItem[] =>
  [0, 1, 2].flatMap((copy) =>
    items.map((item) => ({ ...item, value: `${item.value}-${copy}` }))
  );

const SelectContent = (props: SelectContentProps) => {
  const { items, hasFooter } = props;

  const listItems = hasFooter ? repeatItems(items) : items;

  return (
    <>
      <Select.Button theme={SelectButtonLightTheme} key="button">
        <Select.Value placeholder="Select option" />
        <Select.Arrow theme={SelectArrowTheme} />
      </Select.Button>
      <Select.List key="list" theme={ListTheme}>
        {listItems.map((item, index) => (
          <Select.Item
            theme={SelectItemTheme}
            key={item.value}
            item={item}
            index={index}
          />
        ))}
        {hasFooter ? (
          <Select.ListFooter style={{ padding: 8 }}>Footer</Select.ListFooter>
        ) : null}
      </Select.List>
    </>
  );
};

const SelectPlayground = ({
  appearance,
  props,
  items,
}: ComponentPlaygroundProps<SelectTestProps> & { items: SelectItem[] }) => (
  <ComponentPlayground<SelectTestProps> appearance={appearance} props={props}>
    {({ useHeightWrapper, isOpenedToTop, hasFooter, ...selectProps }) => {
      const makeSelectContent = () => {
        const content = <SelectContent items={items} hasFooter={hasFooter} />;

        return useHeightWrapper ? (
          <div style={{ height: hasFooter ? '260px' : '110px' }}>{content}</div>
        ) : (
          content
        );
      };

      /**
       * The list lays over the button, so the button sits at the bottom
       * of a taller box: the empty space above shows the list opened upward.
       */
      if (isOpenedToTop) {
        return (
          <div style={{ position: 'relative', height: 250 }}>
            <div
              style={{
                position: 'absolute',
                left: 24,
                right: 24,
                bottom: 0,
              }}
            >
              <Select {...selectProps} isDefaultOpen theme={SelectRootTheme}>
                {makeSelectContent()}
              </Select>
            </div>
          </div>
        );
      }

      return (
        <div style={{ margin: '0 20px' }}>
          <Select {...selectProps} theme={SelectRootTheme}>
            {makeSelectContent()}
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
