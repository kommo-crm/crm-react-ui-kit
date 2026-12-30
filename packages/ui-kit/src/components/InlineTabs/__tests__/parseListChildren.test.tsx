import React from 'react';

import {
  InlineTabsOverflowButtonPrimaryTheme,
  OverflowButton,
} from '../components/OverflowButton';
import { InlineTabsTabPrimaryTheme, Tab } from '../components/Tab';
import { parseListChildren } from '../components/List/utils';

const getValues = (children: React.ReactNode) =>
  parseListChildren(children).tabs.map((tab) => tab.props.value);

const getOtherKeys = (children: React.ReactNode) =>
  parseListChildren(children).listChildren.flatMap((child) =>
    child.kind === 'other' ? [child.key] : []
  );

describe('parseListChildren', () => {
  it('returns tabs in order with their props', () => {
    const { tabs } = parseListChildren(
      <>
        <Tab
          theme={InlineTabsTabPrimaryTheme}
          value="a"
          title="A"
          data-amp-key="tab-a"
        >
          A
        </Tab>
        <Tab theme={InlineTabsTabPrimaryTheme} value="b">
          B
        </Tab>
      </>
    );

    expect(tabs.map((tab) => tab.props)).toEqual([
      {
        'theme': InlineTabsTabPrimaryTheme,
        'value': 'a',
        'title': 'A',
        'data-amp-key': 'tab-a',
        'children': 'A',
      },
      { theme: InlineTabsTabPrimaryTheme, value: 'b', children: 'B' },
    ]);
  });

  it('unwraps fragments and nested arrays', () => {
    expect(
      getValues([
        <Tab theme={InlineTabsTabPrimaryTheme} key="a" value="a" />,
        [
          <Tab theme={InlineTabsTabPrimaryTheme} key="b" value="b" />,
          [<Tab theme={InlineTabsTabPrimaryTheme} key="c" value="c" />],
        ],
        <React.Fragment key="d">
          <>
            <Tab theme={InlineTabsTabPrimaryTheme} value="d" />
          </>
        </React.Fragment>,
      ])
    ).toEqual(['a', 'b', 'c', 'd']);
  });

  it('takes only Tab elements as tabs', () => {
    expect(
      getValues(
        <>
          {false}
          {null}
          text
          <span>span</span>
          <Tab theme={InlineTabsTabPrimaryTheme} value="a" />
        </>
      )
    ).toEqual(['a']);
  });

  it('takes overflow buttons out of the children to render', () => {
    const Wrapped = () => (
      <OverflowButton
        theme={InlineTabsOverflowButtonPrimaryTheme}
        aria-label="Wrapped"
      />
    );

    const { overflowButtons, listChildren } = parseListChildren(
      <>
        <OverflowButton
          theme={InlineTabsOverflowButtonPrimaryTheme}
          aria-label="Direct"
        />
        <Tab theme={InlineTabsTabPrimaryTheme} value="a" />
        <Wrapped />
      </>
    );

    expect(overflowButtons.map((button) => button.props['aria-label'])).toEqual(
      ['Direct']
    );
    expect(listChildren.map((child) => child.kind)).toEqual(['tab', 'other']);
  });

  it('does not count a custom wrapper around Tab as a tab', () => {
    const Wrapped = () => <Tab theme={InlineTabsTabPrimaryTheme} value="b" />;

    expect(
      getValues(
        <>
          <Tab theme={InlineTabsTabPrimaryTheme} value="a" />
          <Wrapped />
        </>
      )
    ).toEqual(['a']);
  });

  it('keeps children in markup order', () => {
    const Wrapped = () => <Tab theme={InlineTabsTabPrimaryTheme} value="c" />;
    const span = <span>span</span>;

    const { tabs, listChildren } = parseListChildren(
      <>
        text
        <Tab theme={InlineTabsTabPrimaryTheme} value="a" />
        {span}
        <Tab theme={InlineTabsTabPrimaryTheme} value="b" />
        <Wrapped />
      </>
    );

    expect(listChildren).toMatchObject([
      { kind: 'other', node: 'text' },
      { kind: 'tab', tab: tabs[0], tabIndex: 0 },
      { kind: 'other' },
      { kind: 'tab', tab: tabs[1], tabIndex: 1 },
      { kind: 'other' },
    ]);
  });

  it('keeps the keys of other children when a conditional tab shows', () => {
    const getKeys = (isShown: boolean) =>
      getOtherKeys(
        <>
          <Tab theme={InlineTabsTabPrimaryTheme} value="a" />
          {isShown && <Tab theme={InlineTabsTabPrimaryTheme} value="b" />}
          <span>overflow</span>
        </>
      );

    expect(getKeys(true)).toEqual(getKeys(false));
  });

  it('keeps the key of a child after a conditional sibling', () => {
    const getKeys = (isLoading: boolean) =>
      getOtherKeys(
        <>
          {isLoading && <span>spinner</span>}
          <span>filter</span>
        </>
      );

    expect(getKeys(true)[1]).toBe(getKeys(false)[0]);
  });

  it('moves the key with an explicitly keyed child', () => {
    const [x, y] = getOtherKeys([<span key="x" />, <span key="y" />]);

    expect(getOtherKeys([<span key="y" />, <span key="x" />])).toEqual([y, x]);
  });

  it('gives unique keys to the children of different fragments', () => {
    const keys = getOtherKeys(
      <>
        <>
          <span />
          text
        </>
        <>
          <span />
          text
        </>
      </>
    );

    expect(new Set(keys).size).toBe(4);
  });
});
