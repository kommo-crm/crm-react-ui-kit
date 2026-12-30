import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';

import { Badge, BadgeInfoTheme } from '@ui-kit/components/Badge';
import { Button, ButtonIconSmallGhostTheme } from '@ui-kit/components/Button';
import { Checkbox, CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import {
  InlineInput,
  InlineInputPrimaryTheme,
} from '@ui-kit/components/InlineInput';
import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';
import { Switcher, SwitcherPrimaryTheme } from '@ui-kit/components/Switcher';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import {
  DataList,
  DataListHintTheme,
  DataListItemTheme,
  DataListTermTheme,
  type DataListHintProps,
  type DataListItemProps,
} from '..';

/**
 * Each part sets its own theme.
 */
export type DataListItemTestProps = Pick<DataListItemProps, 'isDisabled'>;

export type DataListHintTestProps = Pick<
  DataListHintProps,
  'isEllipsis' | 'maxRows'
>;

type ValueName =
  | 'Text'
  | 'Text with padding'
  | 'Link'
  | 'InlineInput'
  | 'Switcher'
  | 'Checkbox'
  | 'Badge'
  | 'Button';

/**
 * The list stretches to its container, so a fixed width keeps the long term
 * truncated regardless of the viewport.
 */
const TRUNCATED_CONTAINER_STYLE: React.CSSProperties = {
  width: 320,
};

/**
 * Puts the first line of a value with 20px lines level with the term.
 */
const LONG_TEXT_STYLE: React.CSSProperties = { padding: '6px 0' };

const LONG_WORD_STYLE: React.CSSProperties = {
  ...LONG_TEXT_STYLE,
  maxWidth: '100%',
  overflowWrap: 'break-word',
};

const VALUES: Record<ValueName, React.ReactNode> = {
  'Text': (
    <Text size="l" theme={TextPrimaryTheme}>
      12345
    </Text>
  ),
  'Text with padding': (
    <Text size="l" theme={TextPrimaryTheme} style={LONG_TEXT_STYLE}>
      12345
    </Text>
  ),
  'Link': (
    <Link theme={LinkPrimaryTheme} href="#">
      Dashboard
    </Link>
  ),
  'InlineInput': (
    <InlineInput theme={InlineInputPrimaryTheme} placeholder="Name" />
  ),
  'Switcher': <Switcher theme={SwitcherPrimaryTheme} />,
  'Checkbox': <Checkbox theme={CheckboxLightTheme} />,
  'Badge': <Badge theme={BadgeInfoTheme}>Light</Badge>,
  'Button': <Button theme={ButtonIconSmallGhostTheme}>+</Button>,
};

const VALUE_NAMES = Object.keys(VALUES) as ValueName[];

export const DataListPrimaryPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<DataListItemTestProps>) => (
  <ComponentPlayground<DataListItemTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <DataList>
        <DataList.Item theme={DataListItemTheme} {...p}>
          <DataList.Term theme={DataListTermTheme}>User ID</DataList.Term>
          <DataList.Value>12345</DataList.Value>
        </DataList.Item>
        <DataList.Item theme={DataListItemTheme} {...p}>
          <DataList.Term theme={DataListTermTheme}>
            Enable notifications
          </DataList.Term>
          <DataList.Value>Value</DataList.Value>
          <DataList.Hint theme={DataListHintTheme}>
            Minimize chat apps within a single button
          </DataList.Hint>
        </DataList.Item>
      </DataList>
    )}
  </ComponentPlayground>
);

export const DataListTruncatedPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<DataListItemTestProps>) => (
  <ComponentPlayground<DataListItemTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={TRUNCATED_CONTAINER_STYLE}>
        <DataList>
          <DataList.Item theme={DataListItemTheme} {...p}>
            <DataList.Term theme={DataListTermTheme}>
              Long term that does not fit the term column and gets truncated
            </DataList.Term>
            <DataList.Value>Value</DataList.Value>
          </DataList.Item>
        </DataList>
      </div>
    )}
  </ComponentPlayground>
);

/**
 * A long value between two rows with short ones.
 */
const LongValueList = ({ children }: { children: React.ReactNode }) => (
  <DataList>
    <DataList.Item theme={DataListItemTheme}>
      <DataList.Term theme={DataListTermTheme}>User ID</DataList.Term>
      <DataList.Value>{VALUES.Text}</DataList.Value>
    </DataList.Item>
    <DataList.Item theme={DataListItemTheme}>
      <DataList.Term theme={DataListTermTheme}>Address</DataList.Term>
      <DataList.Value>{children}</DataList.Value>
    </DataList.Item>
    <DataList.Item theme={DataListItemTheme}>
      <DataList.Term theme={DataListTermTheme}>Theme</DataList.Term>
      <DataList.Value>{VALUES.Badge}</DataList.Value>
    </DataList.Item>
  </DataList>
);

export const DataListLongTextPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<object>) => (
  <ComponentPlayground appearance={appearance} props={props}>
    {() => (
      <div style={{ width: 340 }}>
        <LongValueList>
          <Text size="l" theme={TextPrimaryTheme} style={LONG_TEXT_STYLE}>
            Avenida da Liberdade 110, second floor, 1250-096 Lisbon, Portugal
          </Text>
        </LongValueList>
      </div>
    )}
  </ComponentPlayground>
);

export const DataListLongWordPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<object>) => (
  <ComponentPlayground appearance={appearance} props={props}>
    {() => (
      <div style={{ width: 340 }}>
        <LongValueList>
          <Text size="l" theme={TextPrimaryTheme} style={LONG_WORD_STYLE}>
            {LONG_WORD}
          </Text>
        </LongValueList>
      </div>
    )}
  </ComponentPlayground>
);

export const DataListHintWordPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<object>) => (
  <ComponentPlayground appearance={appearance} props={props}>
    {() => (
      <div style={{ width: 340 }}>
        <DataList>
          <DataList.Item theme={DataListItemTheme}>
            <DataList.Term theme={DataListTermTheme}>Email</DataList.Term>
            <DataList.Value>{VALUES.Text}</DataList.Value>
            <DataList.Hint theme={DataListHintTheme}>{LONG_WORD}</DataList.Hint>
          </DataList.Item>
        </DataList>
      </div>
    )}
  </ComponentPlayground>
);

export const DataListHintPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<DataListHintTestProps>) => (
  <ComponentPlayground<DataListHintTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={{ width: 340 }}>
        <DataList>
          <DataList.Item theme={DataListItemTheme}>
            <DataList.Term theme={DataListTermTheme}>Archive</DataList.Term>
            <DataList.Value>{VALUES.Switcher}</DataList.Value>
            <DataList.Hint theme={DataListHintTheme} {...p}>
              {LONG_TEXT}
            </DataList.Hint>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme}>
            <DataList.Term theme={DataListTermTheme}>User ID</DataList.Term>
            <DataList.Value>{VALUES.Text}</DataList.Value>
          </DataList.Item>
        </DataList>
      </div>
    )}
  </ComponentPlayground>
);

export const DataListValuesPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<{ width: number }>) => (
  <ComponentPlayground appearance={appearance} props={props}>
    {({ width }) => (
      <div style={{ width }}>
        <DataList>
          {VALUE_NAMES.map((name) => (
            <DataList.Item key={name} theme={DataListItemTheme}>
              <DataList.Term theme={DataListTermTheme}>{name}</DataList.Term>
              <DataList.Value>{VALUES[name]}</DataList.Value>
            </DataList.Item>
          ))}
        </DataList>
      </div>
    )}
  </ComponentPlayground>
);

/**
 * A disabled row, and one with a class of the consumer on the dimmed parts.
 */
export const DataListOwnClassPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<object>) => (
  <ComponentPlayground appearance={appearance} props={props}>
    {() => (
      <>
        <style>{'.own { opacity: 0.9; }'}</style>
        <DataList>
          {[undefined, 'own'].map((className) => (
            <DataList.Item
              key={className ?? 'kit'}
              theme={DataListItemTheme}
              isDisabled
            >
              <DataList.Term theme={DataListTermTheme} className={className}>
                Theme
              </DataList.Term>
              <DataList.Value>{VALUES.Badge}</DataList.Value>
              <DataList.Hint theme={DataListHintTheme} className={className}>
                Color of the page
              </DataList.Hint>
            </DataList.Item>
          ))}
        </DataList>
      </>
    )}
  </ComponentPlayground>
);
