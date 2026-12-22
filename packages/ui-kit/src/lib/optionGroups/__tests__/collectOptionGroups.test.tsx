import React, { type ReactElement, type ReactNode } from 'react';

import { collectOptionGroups } from '../collectOptionGroups';

type OptionElement = ReactElement<{ name: string }>;
type GroupElement = ReactElement<{ children?: ReactNode }>;

const Option = (_props: { name: string }) => null;
const Group = (_props: { children?: ReactNode }) => null;

const collect = (
  children: ReactNode,
  isShown: (option: OptionElement) => boolean = () => true
) => {
  const { options, entries, rest, hasGroups } = collectOptionGroups({
    children,
    isOption: (child): child is OptionElement =>
      React.isValidElement(child) && child.type === Option,
    isGroup: (child): child is GroupElement =>
      React.isValidElement(child) && child.type === Group,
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

  it('should keep the other children apart from the options', () => {
    const { entries } = collectOptionGroups({
      children: (
        <Group>
          <Option name="a" />
          <hr />
        </Group>
      ),
      isOption: (child): child is OptionElement =>
        React.isValidElement(child) && child.type === Option,
      isGroup: (child): child is GroupElement =>
        React.isValidElement(child) && child.type === Group,
      isShown: () => true,
    });

    expect(entries).toEqual([
      expect.objectContaining({ rest: [<hr key=".1" />] }),
    ]);
    expect(collect([<Option key="a" name="a" />, <hr key="line" />])).toEqual({
      names: ['a'],
      entries: [0],
      rest: 1,
      hasGroups: false,
    });
  });
});
