import React, { type ReactNode } from 'react';

import { getOptionItems } from '../getOptionItems';

const List = ({ children }: { children?: ReactNode }) => <>{children}</>;
const Search = (_: { filter?: unknown }) => null;
const Options = (props: { children?: ReactNode; onLoadMore?: () => void }) => (
  <>{props.children}</>
);
const Item = (_: { item: { value: string; option: string } }) => null;

const TYPES = { list: List, search: Search, options: Options };

const NY = { value: 'ny', option: 'New York' };
const LA = { value: 'la', option: 'Los Angeles' };

describe('getOptionItems', () => {
  it('should return the options of the options part in their order', () => {
    const tree = (
      <List>
        <Search filter={undefined} />
        <Options>
          <Item item={NY} />
          <span>not an option</span>
          <Item item={LA} />
        </Options>
      </List>
    );

    expect(getOptionItems(tree, TYPES)).toEqual({
      items: [NY, LA],
      isComplete: true,
    });
  });

  it('should not find options inside a fragment or a wrapper', () => {
    const tree = (
      <List>
        <Options>
          <>
            <Item item={NY} />
          </>
          <div>
            <Item item={LA} />
          </div>
        </Options>
      </List>
    );

    expect(getOptionItems(tree, TYPES).items).toEqual([]);
  });

  it('should not find options outside the list part', () => {
    const tree = (
      <Options>
        <Item item={NY} />
      </Options>
    );

    expect(getOptionItems(tree, TYPES).items).toEqual([]);
  });

  it('should mark the list incomplete with onLoadMore', () => {
    const tree = (
      <List>
        <Options onLoadMore={() => undefined}>
          <Item item={NY} />
        </Options>
      </List>
    );

    expect(getOptionItems(tree, TYPES).isComplete).toBe(false);
  });

  it('should mark the list incomplete with a server search', () => {
    const tree = (
      <List>
        <Search filter={null} />
        <Options>
          <Item item={NY} />
        </Options>
      </List>
    );

    expect(getOptionItems(tree, TYPES).isComplete).toBe(false);
  });
});
