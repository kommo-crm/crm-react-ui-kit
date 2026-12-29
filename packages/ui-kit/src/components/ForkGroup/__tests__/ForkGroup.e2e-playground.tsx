import React from 'react';

import { ConfigProvider } from '@ui-kit/components/ConfigProvider';
import { Badge, BadgeNeutralTheme } from '@ui-kit/components/Badge';
import type { Appearance } from '@ui-kit/lib/appearance';

import {
  ForkGroup,
  ForkGroupDescriptionTheme,
  ForkGroupIconTheme,
  ForkGroupItemTheme,
  ForkGroupPrimaryTheme,
  ForkGroupTitleTheme,
} from '..';

interface PlaygroundProps {
  appearance: Appearance;
  isDisabled?: boolean;
  isFormatted?: boolean;
  isNarrow?: boolean;
  isPadded?: boolean;
}

export const ForkGroupPlayground = ({
  appearance,
  isDisabled,
  isFormatted,
  isNarrow,
  isPadded,
}: PlaygroundProps) => (
  <ConfigProvider appearance={appearance}>
    <div
      style={{
        width: isNarrow ? 180 : 344,
        padding: isPadded ? 4 : 0,
        background: 'var(--crm-ui-kit-palette-background-default)',
      }}
    >
      <ForkGroup theme={ForkGroupPrimaryTheme}>
        <ForkGroup.Item theme={ForkGroupItemTheme} isDisabled={isDisabled}>
          <ForkGroup.Icon theme={ForkGroupIconTheme} data-testid="action-icon">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="16.5" y="6" width="7" height="7" rx="1" />
              <path d="M20 13v7m-10.5 7v-4a3 3 0 0 1 3-3h15a3 3 0 0 1 3 3v4" />
              <rect x="6" y="27" width="7" height="7" rx="1" />
              <rect x="27" y="27" width="7" height="7" rx="1" />
            </svg>
          </ForkGroup.Icon>
          <ForkGroup.Title theme={ForkGroupTitleTheme}>
            {isNarrow ? 'Configurar notificaciones' : 'Dynamic'}
            {isNarrow && <Badge theme={BadgeNeutralTheme}>New</Badge>}
            {isFormatted && (
              <>
                {' '}
                <u>list</u>
              </>
            )}
          </ForkGroup.Title>
          <ForkGroup.Description theme={ForkGroupDescriptionTheme}>
            {isNarrow
              ? 'Confirmação de configurações: atualizaçõesautomáticas'
              : 'Automatically add or remove leads based on conditions'}
          </ForkGroup.Description>
        </ForkGroup.Item>
        {isNarrow && (
          <ForkGroup.Item theme={ForkGroupItemTheme}>
            <ForkGroup.Title theme={ForkGroupTitleTheme}>
              Manual
            </ForkGroup.Title>
          </ForkGroup.Item>
        )}
      </ForkGroup>
    </div>
  </ConfigProvider>
);

export const TitleOnlyPlayground = ({
  appearance,
}: Pick<PlaygroundProps, 'appearance'>) => (
  <ConfigProvider appearance={appearance}>
    <div
      data-testid="scroller"
      dir="rtl"
      style={{ width: 180, display: 'flex', overflow: 'auto' }}
    >
      <ForkGroup
        theme={ForkGroupPrimaryTheme}
        style={{ minWidth: 0, width: '100%' }}
      >
        <ForkGroup.Item theme={ForkGroupItemTheme}>
          <ForkGroup.Icon theme={ForkGroupIconTheme}>+</ForkGroup.Icon>
          <ForkGroup.Title
            theme={ForkGroupTitleTheme}
            data-testid="wrapping-title"
          >
            Configure an automatic reminder for each upcoming appointment
          </ForkGroup.Title>
        </ForkGroup.Item>
      </ForkGroup>
    </div>
  </ConfigProvider>
);

export const DescriptionOnlyPlayground = ({
  appearance,
  hasIcon = false,
}: Pick<PlaygroundProps, 'appearance'> & { hasIcon?: boolean }) => (
  <ConfigProvider appearance={appearance}>
    <ForkGroup theme={ForkGroupPrimaryTheme}>
      <ForkGroup.Item theme={ForkGroupItemTheme}>
        {hasIcon && (
          <ForkGroup.Icon theme={ForkGroupIconTheme}>+</ForkGroup.Icon>
        )}
        <ForkGroup.Description theme={ForkGroupDescriptionTheme}>
          Details
          {hasIcon && (
            <>
              <br />
              of the
              <br />
              action
            </>
          )}
        </ForkGroup.Description>
      </ForkGroup.Item>
    </ForkGroup>
  </ConfigProvider>
);
