import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { action } from '@storybook/addon-actions';

import { i18n } from '@i18n';

import { CanvasCentered } from '@storybook-utils/constants';

import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';
import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';

import { Callout } from '..';

import {
  CalloutInfoTheme,
  CalloutSuccessTheme,
  CalloutWarningTheme,
  CalloutErrorTheme,
} from '../Callout.themes';

const themeMap = {
  CalloutInfoTheme,
  CalloutSuccessTheme,
  CalloutWarningTheme,
  CalloutErrorTheme,
};

const NARROW_PARENT_STYLE = { width: 240 };

const USAGE = `
import { Callout, CalloutInfoTheme } from '@kommo-crm/crm-react-ui-kit/Callout';
import { Text, TextPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Text';
import { Link, LinkPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Link';

function App() {
  const handleClose = () => {
    console.log('close');
  };

  return (
    <Callout theme={CalloutInfoTheme} onClose={handleClose}>
      <Text theme={TextPrimaryTheme} size="l">
        ${i18n.t('Callout shared inbox')}{' '}
        <Link theme={LinkPrimaryTheme} href="#">
          ${i18n.t('Learn more')}
        </Link>
      </Text>
    </Callout>
  );
}
`;

const SharedInboxMessage = (
  <Text theme={TextPrimaryTheme} size="l">
    {i18n.t('Callout shared inbox')}{' '}
    <Link theme={LinkPrimaryTheme} href="#">
      {i18n.t('Learn more')}
    </Link>
  </Text>
);

const meta = {
  title: 'Components/Callout',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: {
        code: USAGE,
        language: 'jsx',
      },
    },
  },
  component: Callout,
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
  },
  args: {
    theme: CalloutInfoTheme,
    children: SharedInboxMessage,
  },
  render: (args) => {
    const [isHidden, setIsHidden] = useState(false);

    const handleClose = (event: React.MouseEvent<HTMLButtonElement>) => {
      args.onClose?.(event);
      setIsHidden(true);
      setTimeout(() => setIsHidden(false), 1000);
    };

    return (
      <>
        {!isHidden && (
          <Callout {...args} onClose={args.onClose ? handleClose : undefined} />
        )}
      </>
    );
  },
} satisfies Meta<typeof Callout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    onClose: action('onClose'),
  },
};

export const WithoutCloseButton: Story = {};

export const WithoutIcon: Story = {
  args: {
    isIconAvailable: false,
    onClose: action('onClose'),
  },
};

export const NarrowParent: Story = {
  args: {
    children: (
      <Text theme={TextPrimaryTheme} size="l">
        {i18n.t('Callout long message')}
      </Text>
    ),
    onClose: action('onClose'),
  },
  render: (args) => (
    <div style={NARROW_PARENT_STYLE}>
      <Callout {...args} />
    </div>
  ),
};

export const CalloutInfo: Story = {
  tags: ['!dev'],
  args: {
    theme: CalloutInfoTheme,
    children: SharedInboxMessage,
    onClose: action('onClose'),
  },
};

export const CalloutSuccess: Story = {
  tags: ['!dev'],
  args: {
    theme: CalloutSuccessTheme,
    children: SharedInboxMessage,
    onClose: action('onClose'),
  },
};

export const CalloutWarning: Story = {
  tags: ['!dev'],
  args: {
    theme: CalloutWarningTheme,
    children: SharedInboxMessage,
    onClose: action('onClose'),
  },
};

export const CalloutError: Story = {
  tags: ['!dev'],
  args: {
    theme: CalloutErrorTheme,
    children: SharedInboxMessage,
    onClose: action('onClose'),
  },
};
