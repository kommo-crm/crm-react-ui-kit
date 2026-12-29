import React, { type ReactElement, type ReactNode } from 'react';

import { collectOptionGroups } from '../collectOptionGroups';

type OptionElement = ReactElement<{ name: string }>;
type GroupElement = ReactElement<{ children?: ReactNode }>;
type TitleElement = ReactElement<{ name: string }>;

const Option = (_props: { name: string }) => null;
const Group = (_props: { children?: ReactNode }) => null;
const Title = (_props: { name: string }) => null;

const isOption = (child: ReactNode): child is OptionElement =>
  React.isValidElement(child) && child.type === Option;

const isGroup = (child: ReactNode): child is GroupElement =>
  React.isValidElement(child) && child.type === Group;

const isTitle = (child: ReactNode): child is TitleElement =>
  React.isValidElement(child) && child.type === Title;

const collect = (
  children: ReactNode,
  isShown: (option: OptionElement) => boolean = () => true
) => {
  const { options, entries, rest, hasGroups } = collectOptionGroups({
    children,
    isOption,
    isGroup,
    isTitle,
    isShown,
  });

  return {
    names: options.map((option) => option.props.name),
    entries: entries.map((entry) =>
      entry.type === 'option'
        ? entry.index
        : entry.options.map(({ index }) => index)
    ),
    rest: rest.length,
    hasGroups,
  };
};

describe('collectOptionGroups', () => {
  it('should number the options through the groups in the order of the page', () => {
    expect(
      collect([
        <Option key="free" name="free" />,
        <Group key="first">
          <Option name="a" />
          <Option name="b" />
        </Group>,
        <Group key="second">
          <Option name="c" />
        </Group>,
      ])
    ).toEqual({
      names: ['free', 'a', 'b', 'c'],
      entries: [0, [1, 2], [3]],
      rest: 0,
      hasGroups: true,
    });
  });

  it('should drop the options that are not shown and the groups left without options', () => {
    expect(
      collect(
        [
          <Group key="first">
            <Option name="a" />
          </Group>,
          <Group key="empty" />,
          <Group key="second">
            <Option name="b" />
            <Option name="c" />
          </Group>,
        ],
        (option) => option.props.name === 'c'
      )
    ).toEqual({ names: ['c'], entries: [[0]], rest: 0, hasGroups: true });
  });

  it('should tell of the groups even when none of them is shown', () => {
    expect(
      collect(
        <Group>
          <Option name="a" />
        </Group>,
        () => false
      )
    ).toEqual({ names: [], entries: [], rest: 0, hasGroups: true });
  });

  it('should keep the other children apart from the options', () => {
    const { entries } = collectOptionGroups({
      children: (
        <Group>
          <Option name="a" />
          <hr />
        </Group>
      ),
      isOption,
      isGroup,
      isTitle,
      isShown: () => true,
    });

    expect(entries).toEqual([
      expect.objectContaining({
        rest: [expect.objectContaining({ type: 'hr' })],
      }),
    ]);
    expect(collect([<Option key="a" name="a" />, <hr key="line" />])).toEqual({
      names: ['a'],
      entries: [0],
      rest: 1,
      hasGroups: false,
    });
  });

  it('should count the titles of the shown groups, not the groups', () => {
    const { entries, titlesCount } = collectOptionGroups({
      children: [
        <Option key="free" name="free" />,
        <Group key="untitled">
          <Option name="a" />
        </Group>,
        <Group key="hidden">
          <Title name="Hidden" />
          <Option name="hidden" />
        </Group>,
        <Group key="first">
          <Title name="First" />
          <Option name="b" />
        </Group>,
        <Group key="untitled-inside">
          <Option name="c" />
        </Group>,
        <Group key="second">
          <Option name="d" />
          <Title name="Second" />
          <Title name="Extra" />
        </Group>,
      ],
      isOption,
      isGroup,
      isTitle,
      isShown: (option: OptionElement) => option.props.name !== 'hidden',
    });

    expect(titlesCount).toBe(2);
    expect(
      entries.map((entry) => [
        entry.type === 'group' ? (entry.title?.props.name ?? null) : 'option',
        entry.titlesAbove,
      ])
    ).toEqual([
      ['option', 0],
      [null, 0],
      ['First', 1],
      [null, 1],
      ['Second', 2],
    ]);
    expect(entries.at(-1)).toEqual(
      expect.objectContaining({
        rest: [expect.objectContaining({ props: { name: 'Extra' } })],
      })
    );
  });
});
