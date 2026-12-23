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
        ...(isClipped && { height: 220, overflow: 'auto' }),
        ...(isHidden && { display: 'none' }),
      }}
    >
      <div style={{ height: 158 }} />
      <Playground appearance={appearance} props={props} />
      <div style={{ height: 450 }} />
    </div>
  );
};
