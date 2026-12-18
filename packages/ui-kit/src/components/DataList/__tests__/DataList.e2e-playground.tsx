import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import SettingsIcon from '@ui-kit/icons/settings.svg';

import { Button, ButtonIconSmallGhostTheme } from '@ui-kit/components/Button';
import {
  InlineInput,
  InlineInputPrimaryTheme,
} from '@ui-kit/components/InlineInput';
import { Switcher, SwitcherPrimaryTheme } from '@ui-kit/components/Switcher';
import { Checkbox, CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Badge, BadgeInfoTheme } from '@ui-kit/components/Badge';

import { DataList, DataListPrimaryTheme, type DataListItemProps } from '..';

/**
 * The list stretches to its container, so a fixed width keeps the long term
 * truncated regardless of the viewport.
 */
const CONTAINER_STYLE: React.CSSProperties = {
  width: 480,
};

export const DataListPrimaryPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<DataListItemProps>) => (
  <ComponentPlayground<DataListItemProps> appearance={appearance} props={props}>
    {(p) => (
      <div style={CONTAINER_STYLE}>
        <DataList theme={DataListPrimaryTheme}>
          <DataList.Item {...p}>
            <DataList.Term>User ID</DataList.Term>
            <DataList.Value>12345</DataList.Value>
          </DataList.Item>
          <DataList.Item {...p}>
            <DataList.Term>
              Long term that does not fit the term column and gets truncated
            </DataList.Term>
            <DataList.Value>Value</DataList.Value>
          </DataList.Item>
          <DataList.Item {...p}>
            <DataList.Term>Enable notifications</DataList.Term>
            <DataList.Value>Value</DataList.Value>
            <DataList.Hint>
              Minimize chat apps within a single button
            </DataList.Hint>
          </DataList.Item>
          <DataList.Item {...p}>
            <DataList.Term>
              <label htmlFor="data-list-name">Name</label>
            </DataList.Term>
            <DataList.Value>
              <InlineInput
                id="data-list-name"
                theme={InlineInputPrimaryTheme}
                placeholder="Plain text"
              />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item {...p}>
            <DataList.Term>
              <label htmlFor="data-list-switcher">Switcher</label>
            </DataList.Term>
            <DataList.Value>
              <Switcher id="data-list-switcher" theme={SwitcherPrimaryTheme} />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item {...p}>
            <DataList.Term>
              <label htmlFor="data-list-checkbox">Checkbox</label>
            </DataList.Term>
            <DataList.Value>
              <Checkbox id="data-list-checkbox" theme={CheckboxLightTheme} />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item {...p}>
            <DataList.Term>Settings</DataList.Term>
            <DataList.Value>
              <Button theme={ButtonIconSmallGhostTheme} aria-label="Settings">
                <SettingsIcon
                  width={16}
                  height={16}
                  style={{ display: 'flex' }}
                />
              </Button>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item {...p}>
            <DataList.Term>Theme</DataList.Term>
            <DataList.Value>
              <Badge theme={BadgeInfoTheme}>Light</Badge>
            </DataList.Value>
          </DataList.Item>
        </DataList>
      </div>
    )}
  </ComponentPlayground>
);
