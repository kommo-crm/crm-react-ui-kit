import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useArgs } from '@storybook/preview-api';

import { i18n } from '@i18n';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';

import {
  ColorPicker,
  ColorPickerPrimaryTheme,
  type ColorPickerProps,
} from '..';

const renderPicker = (props: ColorPickerProps) => (
  <div style={{ minHeight: 300, textAlign: 'center' }}>
    <ColorPicker {...props}>
      <ColorPicker.Trigger>
        <Button type="button" theme={ButtonPrimaryTheme}>
          {i18n.t('Accent color')}
        </Button>
      </ColorPicker.Trigger>
      <ColorPicker.Content>
        <ColorPicker.Controls>
          <ColorPicker.Range />
          <ColorPicker.HexInput aria-label={i18n.t('Hex color')} />
          <ColorPicker.HueSlider />
        </ColorPicker.Controls>
      </ColorPicker.Content>
    </ColorPicker>
  </div>
);

const meta = {
  title: 'Components/ColorPicker',
  component: ColorPicker,
  args: { theme: ColorPickerPrimaryTheme, children: <></> },
  argTypes: {
    theme: { control: false },
    children: { control: false },
    value: { control: 'color' },
  },
  render: (props) => {
    const [, updateArgs] = useArgs();

    return renderPicker({
      ...props,
      onChange: (value) => {
        props.onChange?.(value);
        updateArgs({ value });
      },
      onOpen: (isOpen) => {
        props.onOpen?.(isOpen);
        updateArgs({ isOpen });
      },
    });
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { value: '#404dd4', isOpen: false } };
export const Uncontrolled: Story = {
  args: { defaultValue: '#404dd4' },
  render: renderPicker,
};
export const Primary: Story = {
  tags: ['!dev'],
  args: { defaultValue: '#404dd4', isDefaultOpen: true },
  render: renderPicker,
};
