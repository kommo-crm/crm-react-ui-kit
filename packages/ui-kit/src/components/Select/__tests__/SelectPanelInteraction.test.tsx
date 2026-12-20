import React, { type ReactNode, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import {
  Select,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchTheme,
  SelectStatusTheme,
} from '..';

const Field = ({ label = 'Query' }: { label?: string }) => (
  <Select.Search theme={SelectSearchTheme}>
    <Select.SearchInput aria-label={label} />
  </Select.Search>
);

const Panel = ({
  children,
  onKeyDown,
  onChange,
}: {
  children?: ReactNode;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  onChange?: () => void;
}) => (
  <Select theme={SelectRootTheme} isDefaultOpen onChange={onChange}>
    <Select.Button theme={SelectButtonLightTheme}>Open</Select.Button>
    <Select.Content theme={SelectListTheme} onKeyDown={onKeyDown}>
      {children}
      <Select.Viewport>
        <Select.Item
          theme={SelectItemTheme}
          item={{ value: 1, option: 'One' }}
        />
      </Select.Viewport>
    </Select.Content>
  </Select>
);

describe('Select panel interactions', () => {
  it.each(['Loading', 'Error'])(
    'keeps Enter in the field during %s from submitting a form',
    async (state) => {
      const handleSubmit = jest.fn((e) => e.preventDefault());
      const user = userEvent.setup();

      render(
        <form onSubmit={handleSubmit}>
          <Panel>
            <Field />
            {state === 'Loading' ? (
              <Select.Loading />
            ) : (
              <Select.Error theme={SelectStatusTheme}>Error</Select.Error>
            )}
          </Panel>
          <button type="submit">Submit</button>
        </form>
      );
      await user.click(screen.getByRole('combobox'));
      await user.keyboard('{Enter}');
      expect(handleSubmit).not.toHaveBeenCalled();
      expect(screen.getByRole('combobox')).toHaveFocus();
      await user.click(screen.getByRole('button', { name: 'Submit' }));
      expect(handleSubmit).toHaveBeenCalledTimes(1);
    }
  );

  it('lets the consumer cancel navigation from the list', async () => {
    const handleChange = jest.fn();
    const user = userEvent.setup();

    render(
      <Panel onChange={handleChange} onKeyDown={(e) => e.preventDefault()} />
    );
    screen.getByRole('list').focus();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(handleChange).not.toHaveBeenCalled();
    expect(screen.getByRole('list')).toBeVisible();
  });

  it('closes on Shift+Tab to the trigger', async () => {
    const user = userEvent.setup();

    render(
      <Panel>
        <Field />
      </Panel>
    );
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('keeps the outer panel open while its portalled child receives focus and clicks', async () => {
    const user = userEvent.setup();

    render(
      <Panel>
        <Field />
        <Select theme={SelectRootTheme}>
          <Select.Button theme={SelectButtonLightTheme}>Inner</Select.Button>
          <Select.Content theme={SelectListTheme} container={document.body}>
            <Field label="Inner query" />
            <Select.Viewport>{[]}</Select.Viewport>
          </Select.Content>
        </Select>
      </Panel>
    );
    await user.click(screen.getByRole('button', { name: 'Inner' }));
    const input = screen.getByRole('combobox', { name: 'Inner query' });

    expect(input).toHaveFocus();
    await user.click(input);
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Inner' })).toHaveFocus();
    expect(screen.getByRole('combobox', { name: 'Query' })).toBeVisible();
  });

  it('restores keyboard navigation when the focused Retry control disappears', async () => {
    const user = userEvent.setup();

    const Retry = () => {
      const [error, setError] = useState(true);

      return (
        <Panel>
          <Field />
          {error && (
            <Select.Error theme={SelectStatusTheme}>
              <button onClick={() => setError(false)}>Retry</button>
            </Select.Error>
          )}
        </Panel>
      );
    };

    render(<Retry />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('combobox')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
  });
});
