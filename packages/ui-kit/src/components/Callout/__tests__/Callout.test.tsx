import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import { omit } from '@ui-kit/utils';

import {
  type CalloutProps,
  type CalloutThemeType,
  Callout,
  CalloutErrorTheme,
  CalloutInfoTheme,
  CalloutSuccessTheme,
  CalloutWarningTheme,
} from '..';

import '@testing-library/jest-dom';

const DATA_COMPONENT_TEST_ID = 'Callout';
const DATA_CHILDREN_TEST_ID = 'CalloutChildren';

const THEMES: Array<[string, CalloutThemeType]> = [
  ['CalloutInfoTheme', CalloutInfoTheme],
  ['CalloutSuccessTheme', CalloutSuccessTheme],
  ['CalloutWarningTheme', CalloutWarningTheme],
  ['CalloutErrorTheme', CalloutErrorTheme],
];

const renderCallout = (props?: Partial<CalloutProps>) => {
  return render(
    <Callout
      theme={CalloutErrorTheme}
      data-testid={DATA_COMPONENT_TEST_ID}
      {...props}
    >
      <p data-testid={DATA_CHILDREN_TEST_ID}>Content</p>
    </Callout>
  );
};

/**
 * Returns the `<style>` elements that hold Callout theme properties.
 */
const getCalloutStyles = () =>
  [...document.head.querySelectorAll('style')].filter((style) =>
    style.textContent?.includes('--crm-ui-kit-callout-background-color')
  );

describe('Callout', () => {
  it('should be defined', () => {
    expect(Callout).toBeDefined();
  });

  it('should apply custom css properties', async () => {
    const className = 'my-class';

    renderCallout({ className });

    const element = screen.getByTestId(DATA_COMPONENT_TEST_ID);

    expect(element).toHaveClass(className);
    /**
     * 1. Modular className
     * 2. Theme className
     * 3. Additional class `my-class`
     */
    expect(element.classList).toHaveLength(3);
  });

  it('should children be defined', async () => {
    renderCallout();

    const children = screen.getByTestId(DATA_CHILDREN_TEST_ID);

    expect(children).toBeInTheDocument();
  });

  itFollowsComponentContract({
    component: Callout,
    displayName: 'Callout',
    props: { theme: CalloutInfoTheme, children: 'Content' },
  });

  it('should call onClose once on a click of the close button', async () => {
    const user = userEvent.setup();
    const handleClose = jest.fn();

    renderCallout({ onClose: handleClose });

    await user.click(screen.getByRole('button'));

    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(handleClose).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'click' })
    );
  });

  it('should call onClose once on a tap of the close button', async () => {
    const user = userEvent.setup();
    const handleClose = jest.fn();

    renderCallout({ onClose: handleClose });

    await user.pointer({
      keys: '[TouchA]',
      target: screen.getByRole('button'),
    });

    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(handleClose).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'click' })
    );
  });

  it('should call onClose on Enter and Space on the focused close button', async () => {
    const user = userEvent.setup();
    const handleClose = jest.fn();

    renderCallout({ onClose: handleClose });

    await user.tab();

    expect(screen.getByRole('button')).toHaveFocus();

    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(handleClose).toHaveBeenCalledTimes(2);
  });

  it('should add one style element per theme, not per callout', () => {
    const theme: CalloutThemeType = { ...CalloutInfoTheme };
    const before = getCalloutStyles().length;

    const { unmount } = render(
      <>
        <Callout theme={theme}>First</Callout>
        <Callout theme={theme}>Second</Callout>
        <Callout theme={theme}>Third</Callout>
      </>
    );

    expect(getCalloutStyles()).toHaveLength(before + 1);

    unmount();
    render(<Callout theme={theme}>Again</Callout>);

    expect(getCalloutStyles()).toHaveLength(before + 1);
  });

  it('should apply a consumer theme built from a kit theme', () => {
    const theme: CalloutThemeType = {
      ...CalloutErrorTheme,
      '--crm-ui-kit-callout-background-color': 'rgb(1, 2, 3)',
      '--crm-ui-kit-callout-icon-color': 'rgb(7, 8, 9)',
    };

    renderCallout({ theme });

    const themeStyle = getCalloutStyles().find((style) =>
      style.textContent?.includes('rgb(1, 2, 3)')
    );
    const themeClassName = themeStyle?.textContent?.match(/^\.([\w-]+)/)?.[1];

    expect(themeStyle?.textContent).toContain(
      '--crm-ui-kit-callout-icon-color: rgb(7, 8, 9)'
    );
    expect(themeClassName).toBeDefined();
    expect(screen.getByTestId(DATA_COMPONENT_TEST_ID)).toHaveClass(
      themeClassName!
    );
  });

  it('should leave out a theme key whose value is undefined', () => {
    const theme: CalloutThemeType = {
      ...CalloutInfoTheme,
      '--crm-ui-kit-callout-background-color': 'rgb(4, 5, 6)',
      '--crm-ui-kit-callout-close-icon-color': undefined,
    };

    renderCallout({ theme, onClose: jest.fn() });

    const themeStyle = getCalloutStyles().find((style) =>
      style.textContent?.includes('rgb(4, 5, 6)')
    );

    expect(themeStyle?.textContent).toBeDefined();
    expect(themeStyle?.textContent).not.toContain('undefined');
  });

  it.each(THEMES)('%s should set the close icon color', (_, theme) => {
    expect(theme['--crm-ui-kit-callout-close-icon-color']).toBe(
      'var(--crm-ui-kit-palette-text-secondary-dark)'
    );
  });

  it.each(THEMES)(
    '%s should have values that are valid for a CSS declaration',
    (_, theme) => {
      for (const value of Object.values(omit(theme, ['Icon']))) {
        expect(value).not.toMatch(/;/);
      }
    }
  );
});
