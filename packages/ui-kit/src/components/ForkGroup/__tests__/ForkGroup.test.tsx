import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { ForkGroup, ForkGroupTheme } from '..';

import '@testing-library/jest-dom';

describe('ForkGroup', () => {
  itFollowsComponentContract({
    component: ForkGroup,
    displayName: 'ForkGroup',
    props: { theme: ForkGroupTheme },
  });

  for (const part of ['Item', 'Icon', 'Title', 'Description'] as const) {
    itFollowsComponentContract({
      component: ForkGroup[part],
      displayName: `ForkGroup.${part}`,
      props: {},
    });
  }

  it('composes touch handlers and clears feedback when a gesture is cancelled', () => {
    const onTouchStart = jest.fn();
    const onTouchCancel = jest.fn();
    const onTouchEnd = jest.fn();
    const onClick = jest.fn();

    render(
      <ForkGroup theme={ForkGroupTheme}>
        <ForkGroup.Item
          onClick={onClick}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchCancel}
        >
          Next
        </ForkGroup.Item>
      </ForkGroup>
    );
    const button = screen.getByRole('button', { name: 'Next' });
    const resting = button.className;

    fireEvent.touchStart(button);
    expect(button.className).not.toBe(resting);
    fireEvent.touchCancel(button);
    expect(button.className).toBe(resting);
    expect(onTouchCancel).toHaveBeenCalledTimes(1);
    onTouchStart.mockImplementationOnce((event: React.TouchEvent) =>
      event.preventDefault()
    );
    fireEvent.touchStart(button);
    expect(button.className).toBe(resting);
    fireEvent.touchEnd(button, { targetTouches: [] });
    expect(onTouchStart).toHaveBeenCalledTimes(2);
    expect(onTouchEnd).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('activates each action independently and keeps the containing form open', async () => {
    const onFirst = jest.fn();
    const onSecond = jest.fn();
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );

    render(
      <form onSubmit={onSubmit}>
        <ForkGroup theme={ForkGroupTheme} aria-label="Actions">
          <ForkGroup.Item onClick={onFirst}>
            <ForkGroup.Icon>Decorative</ForkGroup.Icon>
            <ForkGroup.Title>First</ForkGroup.Title>
            <ForkGroup.Description>Details</ForkGroup.Description>
          </ForkGroup.Item>
          <ForkGroup.Item isDisabled onClick={onSecond}>
            Unavailable
          </ForkGroup.Item>
          <ForkGroup.Item onClick={onSecond}>{0}</ForkGroup.Item>
        </ForkGroup>
      </form>
    );

    const button = screen.getByRole('button', { name: 'First Details' });

    await userEvent.tab();
    expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(screen.getByText('Details'));
    expect(onFirst).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole('button', { name: 'Unavailable' }));
    expect(onSecond).not.toHaveBeenCalled();
    button.focus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: '0' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onSecond).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
