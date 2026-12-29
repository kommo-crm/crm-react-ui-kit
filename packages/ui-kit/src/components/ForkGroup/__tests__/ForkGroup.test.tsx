import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Badge, BadgeNeutralTheme } from '@ui-kit/components/Badge';
import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import {
  ForkGroup,
  ForkGroupDescriptionTheme,
  ForkGroupIconTheme,
  ForkGroupItemTheme,
  ForkGroupPrimaryTheme,
  ForkGroupTitleTheme,
} from '..';

import '@testing-library/jest-dom';

describe('ForkGroup', () => {
  itFollowsComponentContract({
    component: ForkGroup,
    displayName: 'ForkGroup',
    props: { theme: ForkGroupPrimaryTheme },
  });

  for (const [part, theme] of [
    ['Item', ForkGroupItemTheme],
    ['Icon', ForkGroupIconTheme],
    ['Title', ForkGroupTitleTheme],
    ['Description', ForkGroupDescriptionTheme],
  ] as const) {
    itFollowsComponentContract({
      component: ForkGroup[part],
      displayName: `ForkGroup.${part}`,
      props: { theme },
    });
  }

  it('gives each part its own theme', () => {
    render(
      <ForkGroup theme={ForkGroupPrimaryTheme}>
        <ForkGroup.Item theme={ForkGroupItemTheme}>
          <ForkGroup.Icon theme={ForkGroupIconTheme} data-testid="icon" />
          <ForkGroup.Title theme={ForkGroupTitleTheme}>Title</ForkGroup.Title>
          <ForkGroup.Description theme={ForkGroupDescriptionTheme}>
            Description
          </ForkGroup.Description>
        </ForkGroup.Item>
      </ForkGroup>
    );

    const themes = [
      [screen.getByRole('list'), ForkGroupPrimaryTheme],
      [screen.getByRole('button'), ForkGroupItemTheme],
      [screen.getByTestId('icon'), ForkGroupIconTheme],
      [screen.getByText('Title'), ForkGroupTitleTheme],
      [screen.getByText('Description'), ForkGroupDescriptionTheme],
    ] as const;
    const names = themes.flatMap(([, theme]) => Object.keys(theme));

    for (const [element, theme] of themes) {
      const style = getComputedStyle(element);

      expect(names.filter((name) => style.getPropertyValue(name))).toEqual(
        Object.keys(theme)
      );
    }
  });

  it('keeps the icon hidden from assistive technology when aria-hidden is passed', () => {
    render(
      <ForkGroup.Icon
        theme={ForkGroupIconTheme}
        aria-hidden={false}
        data-testid="icon"
      />
    );

    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true');
  });

  it.each([0, 1, 6, 7])(
    'renders all %i actions in their supplied order',
    (count) => {
      const names = Array.from({ length: count }, (_, index) => String(index));

      render(
        <ForkGroup theme={ForkGroupPrimaryTheme}>
          {names.map((name) => (
            <ForkGroup.Item theme={ForkGroupItemTheme} key={name}>
              {name}
            </ForkGroup.Item>
          ))}
        </ForkGroup>
      );
      expect(screen.getByRole('list')).toBeInTheDocument();
      expect(
        screen.queryAllByRole('button').map((button) => button.textContent)
      ).toEqual(names);
    }
  );

  it('composes touch handlers and clears feedback when a gesture is cancelled', () => {
    const onTouchStart = jest.fn();
    const onTouchCancel = jest.fn();
    const onTouchEnd = jest.fn();
    const onClick = jest.fn();

    render(
      <ForkGroup theme={ForkGroupPrimaryTheme}>
        <ForkGroup.Item
          theme={ForkGroupItemTheme}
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

  it('keeps each action highlighted until all its own contacts end or cancel', () => {
    render(
      <ForkGroup theme={ForkGroupPrimaryTheme}>
        <ForkGroup.Item theme={ForkGroupItemTheme} className="consumer-card">
          <ForkGroup.Title theme={ForkGroupTitleTheme}>Primary</ForkGroup.Title>
          <ForkGroup.Description theme={ForkGroupDescriptionTheme}>
            Details
          </ForkGroup.Description>
        </ForkGroup.Item>
        <ForkGroup.Item theme={ForkGroupItemTheme}>Other</ForkGroup.Item>
      </ForkGroup>
    );
    const first = screen.getByRole('button', { name: 'Primary Details' });
    const other = screen.getByRole('button', { name: 'Other' });
    const title = screen.getByText('Primary');
    const description = screen.getByText('Details');
    const remaining = [{ target: description }, { target: other }];
    const resting = first.className;
    const otherResting = other.className;

    expect(first).toHaveClass('consumer-card');
    fireEvent.touchStart(title);
    fireEvent.touchStart(description);
    fireEvent.touchStart(other);
    fireEvent.touchEnd(title, { targetTouches: [], touches: remaining });
    expect(first.className).not.toBe(resting);
    fireEvent.touchStart(title);
    fireEvent.touchCancel(title, { targetTouches: [], touches: remaining });
    expect(first.className).not.toBe(resting);
    fireEvent.touchEnd(description, {
      targetTouches: [],
      touches: [{ target: other }],
    });
    expect(first.className).toBe(resting);
    expect(other.className).not.toBe(otherResting);
    fireEvent.touchEnd(other, { targetTouches: [], touches: [] });
    expect(other.className).toBe(otherResting);
  });

  it('activates each action independently and keeps the containing form open', async () => {
    const onFirst = jest.fn();
    const onSecond = jest.fn();
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );

    render(
      <form onSubmit={onSubmit}>
        <ForkGroup theme={ForkGroupPrimaryTheme} aria-label="Actions">
          <ForkGroup.Item theme={ForkGroupItemTheme} onClick={onFirst}>
            <ForkGroup.Icon theme={ForkGroupIconTheme}>
              Decorative
            </ForkGroup.Icon>
            <ForkGroup.Title theme={ForkGroupTitleTheme}>
              First <Badge theme={BadgeNeutralTheme}>Recommended</Badge>
            </ForkGroup.Title>
            <ForkGroup.Description theme={ForkGroupDescriptionTheme}>
              Details
            </ForkGroup.Description>
          </ForkGroup.Item>
          <ForkGroup.Item
            theme={ForkGroupItemTheme}
            isDisabled
            onClick={onSecond}
          >
            Unavailable
          </ForkGroup.Item>
          <ForkGroup.Item theme={ForkGroupItemTheme} onClick={onSecond}>
            {0}
          </ForkGroup.Item>
        </ForkGroup>
        <ForkGroup theme={ForkGroupPrimaryTheme}>
          <ForkGroup.Item theme={ForkGroupItemTheme} type="submit">
            Submit
          </ForkGroup.Item>
        </ForkGroup>
      </form>
    );

    const button = screen.getByRole('button', {
      name: 'First Recommended Details',
    });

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
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
