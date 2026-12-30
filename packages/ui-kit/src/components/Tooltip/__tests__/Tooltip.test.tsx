import { readFileSync } from 'node:fs';
import path from 'node:path';

import React, { StrictMode, useState } from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';
import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { Tabs, TabsPrimaryTheme } from '@ui-kit/components/Tabs';

import {
  Tooltip,
  TooltipArrowTheme,
  TooltipContentTheme,
  type TooltipContentThemeType,
  type TooltipRootProps,
} from '..';

const getVisibleContent = () =>
  document.querySelector<HTMLElement>(
    '[data-radix-popper-content-wrapper] > *'
  );

type RenderOptions = {
  rootProps?: Partial<TooltipRootProps>;
  isStrict?: boolean;
};

const renderTooltip = ({ rootProps, isStrict }: RenderOptions = {}) => {
  const user = userEvent.setup();

  const renderTree = (props?: Partial<TooltipRootProps>) => (
    <Tooltip.Root {...props}>
      <Tooltip.Trigger>Trigger</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content theme={TooltipContentTheme}>
          Hint
          <Tooltip.Arrow theme={TooltipArrowTheme} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );

  const result = render(renderTree(rootProps), {
    wrapper: isStrict ? StrictMode : undefined,
  });

  return {
    ...result,
    user,
    trigger: screen.getByRole('button', { name: 'Trigger' }),
    rerenderWith: (props: Partial<TooltipRootProps>) =>
      result.rerender(renderTree(props)),
  };
};

/**
 * Radix opens and closes on timers, so negative assertions need them flushed.
 */
const flushTimers = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 10)));

/**
 * Radix starts tracking the grace area only after `pointerleave`, so the close
 * needs one more pointer move outside of it. jsdom has no PointerEvent, and
 * user-event does not re-dispatch a move over the same target.
 */
const moveAway = async () => {
  await flushTimers();
  fireEvent(
    document.body,
    new MouseEvent('pointermove', { bubbles: true, clientX: 500, clientY: 500 })
  );
};

const expectClosed = () =>
  waitFor(() => {
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

describe('Tooltip', () => {
  it('opens on hover and closes on unhover', async () => {
    const { user, trigger } = renderTooltip();

    await user.hover(trigger);

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Hint');

    await user.unhover(trigger);
    await moveAway();

    await expectClosed();
  });

  it('renders content in a portal', async () => {
    const { user, trigger, container } = renderTooltip();

    await user.hover(trigger);

    const tooltip = await screen.findByRole('tooltip');

    expect(document.body.contains(tooltip)).toBe(true);
    expect(container.contains(tooltip)).toBe(false);
  });

  it('opens with no delay by default', async () => {
    const { user, trigger } = renderTooltip();

    await user.hover(trigger);

    /**
     * Far below the Radix default delay of 700ms.
     */
    expect(
      await screen.findByRole('tooltip', {}, { timeout: 300 })
    ).toBeInTheDocument();
  });

  it('links trigger and tooltip via aria-describedby', async () => {
    const { user, trigger } = renderTooltip();

    await user.hover(trigger);

    const tooltip = await screen.findByRole('tooltip');

    expect(tooltip.id).not.toBe('');
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('controlled: isOpen keeps it open and unhover only calls onOpenChange(false)', async () => {
    const onOpenChange = jest.fn();
    const { user, trigger } = renderTooltip({
      rootProps: { isOpen: true, onOpenChange },
    });

    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    await user.hover(trigger);
    await user.unhover(trigger);
    await moveAway();

    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
    expect(onOpenChange).not.toHaveBeenCalledWith(true);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('stays controlled when isOpen becomes undefined', async () => {
    const onOpenChange = jest.fn();
    const { user, trigger, rerenderWith } = renderTooltip({
      rootProps: { isOpen: true, onOpenChange },
    });

    rerenderWith({ onOpenChange });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await user.hover(trigger);
    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledWith(true);
    });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    rerenderWith({ isOpen: true, onOpenChange });

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('stays uncontrolled when isOpen appears later', async () => {
    const { user, trigger, rerenderWith } = renderTooltip();

    rerenderWith({ isOpen: true });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await user.hover(trigger);

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
  });

  it('isDefaultOpen renders open initially', () => {
    renderTooltip({ rootProps: { isDefaultOpen: true } });

    expect(screen.getByRole('tooltip')).toHaveTextContent('Hint');
  });

  it('trigger does not submit a surrounding form', async () => {
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );
    const user = userEvent.setup();

    render(
      <form onSubmit={onSubmit}>
        <Tooltip.Root>
          <Tooltip.Trigger>Trigger</Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
        <button type="submit">Save</button>
      </form>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    expect(trigger).toHaveAttribute('type', 'button');

    await user.click(trigger);

    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('trigger outside Root throws', () => {
    /**
     * React logs the error thrown during render on its own.
     */
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    expect(() => render(<Tooltip.Trigger>Trigger</Tooltip.Trigger>)).toThrow(
      '`Tooltip.Trigger` must be used within `Tooltip`'
    );

    consoleErrorSpy.mockRestore();
  });

  it('trigger keeps a caller-provided type', () => {
    render(
      <Tooltip.Root>
        <Tooltip.Trigger type="submit">Trigger</Tooltip.Trigger>
      </Tooltip.Root>
    );

    expect(screen.getByRole('button', { name: 'Trigger' })).toHaveAttribute(
      'type',
      'submit'
    );
  });

  it('trigger with asChild does not inject type', () => {
    render(
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span>Trigger</span>
        </Tooltip.Trigger>
      </Tooltip.Root>
    );

    expect(screen.getByText('Trigger')).not.toHaveAttribute('type');
  });

  it('applies default side/align', () => {
    renderTooltip({ rootProps: { isOpen: true } });

    const content = getVisibleContent();

    expect(content).toHaveAttribute('data-side', 'top');
    expect(content).toHaveAttribute('data-align', 'center');
  });

  it('passes style and aria-label to content', () => {
    render(
      <Tooltip.Root isOpen>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            theme={TooltipContentTheme}
            style={{ color: 'red' }}
            aria-label="Accessible hint"
          >
            Hint
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    expect(getVisibleContent()).toHaveStyle({ color: 'red' });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Accessible hint');
  });

  it('portal mounts content into a custom container', () => {
    const container = document.createElement('div');

    document.body.appendChild(container);

    render(
      <Tooltip.Root isOpen>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal container={container}>
          <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    expect(container).toContainElement(screen.getByRole('tooltip'));

    container.remove();
  });

  it('marks the content as an inverse surface', () => {
    renderTooltip({ rootProps: { isOpen: true } });

    expect(getVisibleContent()).toHaveAttribute(
      'data-crm-ui-kit-surface',
      'inverse'
    );
  });

  it('hoverable content stays open while pointer is inside', async () => {
    const { user, trigger } = renderTooltip();

    await user.hover(trigger);
    await screen.findByRole('tooltip');

    await user.hover(getVisibleContent()!);
    await flushTimers();

    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    await user.unhover(getVisibleContent()!);
    await moveAway();

    await expectClosed();
  });
});

describe('Tooltip isDisabled', () => {
  it('does not open on hover', async () => {
    const onOpenChange = jest.fn();
    const { user, trigger, rerenderWith } = renderTooltip({
      rootProps: { isDisabled: true, onOpenChange },
    });

    await user.hover(trigger);
    await flushTimers();

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.unhover(trigger);
    rerenderWith({ onOpenChange });
    await user.hover(trigger);

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('closes an open tooltip and calls onOpenChange(false) once', async () => {
    const onOpenChange = jest.fn();
    const { rerenderWith } = renderTooltip({
      rootProps: { isDefaultOpen: true, onOpenChange },
    });

    rerenderWith({ isDisabled: true, onOpenChange });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[false]]);

    rerenderWith({ isDisabled: true, onOpenChange });
    await flushTimers();

    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it('calls onOpenChange(false) once in StrictMode', async () => {
    const onOpenChange = jest.fn();
    const { rerenderWith } = renderTooltip({
      rootProps: { isDefaultOpen: true, onOpenChange },
      isStrict: true,
    });

    rerenderWith({ isDisabled: true, onOpenChange });
    await flushTimers();

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('calls onOpenChange(false) once when a click both closes and disables the tooltip', async () => {
    const onOpenChange = jest.fn();

    const Example = () => {
      const [isDisabled, setIsDisabled] = useState(false);

      return (
        <Tooltip.Root
          isDefaultOpen
          isDisabled={isDisabled}
          onOpenChange={onOpenChange}
        >
          <Tooltip.Trigger onClick={() => setIsDisabled(true)}>
            Trigger
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      );
    };

    render(<Example />);

    fireEvent.click(screen.getByRole('button', { name: 'Trigger' }));
    await flushTimers();

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('does not call onOpenChange when the tooltip is closed', async () => {
    const onOpenChange = jest.fn();
    const { user, trigger, rerenderWith } = renderTooltip({
      rootProps: { onOpenChange },
    });

    rerenderWith({ isDisabled: true, onOpenChange });
    await flushTimers();

    expect(onOpenChange).not.toHaveBeenCalled();

    rerenderWith({ onOpenChange });
    await user.hover(trigger);
    await screen.findByRole('tooltip');
    rerenderWith({ isDisabled: true, onOpenChange });

    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('keeps isDefaultOpen closed from the first render without calling onOpenChange', async () => {
    const onOpenChange = jest.fn();
    const { user, trigger, rerenderWith } = renderTooltip({
      rootProps: { isDefaultOpen: true, isDisabled: true, onOpenChange },
      isStrict: true,
    });

    await flushTimers();

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();

    rerenderWith({ isDefaultOpen: true, onOpenChange });
    await flushTimers();

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.hover(trigger);
    await screen.findByRole('tooltip');
    rerenderWith({ isDefaultOpen: true, isDisabled: true, onOpenChange });

    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('leaves a controlled tooltip to isOpen without calling onOpenChange', async () => {
    const onOpenChange = jest.fn();
    const { user, rerenderWith } = renderTooltip({
      rootProps: { isOpen: true, isDefaultOpen: true, onOpenChange },
    });

    rerenderWith({
      isOpen: true,
      isDefaultOpen: true,
      isDisabled: true,
      onOpenChange,
    });
    await flushTimers();

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');

    expect(onOpenChange.mock.calls).toEqual([[false]]);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    rerenderWith({ isOpen: false, isDisabled: true, onOpenChange });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it('stays closed after enabling while the pointer is still on the trigger', async () => {
    const { user, trigger, rerenderWith } = renderTooltip();

    await user.hover(trigger);
    await screen.findByRole('tooltip');

    rerenderWith({ isDisabled: true });
    rerenderWith({ isDisabled: false });
    fireEvent(trigger, new MouseEvent('pointermove', { bubbles: true }));
    await flushTimers();

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await user.unhover(trigger);
    await user.hover(trigger);

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
  });
});

const COMPONENTS_PATH = path.join(__dirname, '../components');

const readStyles = (file: string) =>
  readFileSync(path.join(COMPONENTS_PATH, file), 'utf8');

const getUsedVariables = (styles: string) =>
  Array.from(new Set(styles.match(/--crm-ui-kit-[\w-]+/g))).sort();

const getVariable = (element: Element, name: string) =>
  getComputedStyle(element).getPropertyValue(name);

describe('Tooltip themes', () => {
  it.each([
    [
      'Tooltip.Content',
      'Content/TooltipContent.module.css',
      TooltipContentTheme,
    ],
    ['Tooltip.Arrow', 'Arrow/TooltipArrow.module.css', TooltipArrowTheme],
  ])('%s reads the variables of its own theme only', (_, file, theme) => {
    expect(getUsedVariables(readStyles(file))).toEqual(
      Object.keys(theme).sort()
    );
  });

  it('each part sets its own theme on its own element', () => {
    const { trigger } = renderTooltip({ rootProps: { isOpen: true } });

    const content = getVisibleContent()!;
    const [arrowBorder, arrowFill] = content.querySelectorAll('svg');

    expect(content).toHaveAttribute(
      'class',
      expect.stringContaining('crm-ui-kit-theme-')
    );
    expect(getVariable(content, '--crm-ui-kit-tooltip-content-max-width')).toBe(
      '240px'
    );
    expect(getVariable(content, '--crm-ui-kit-tooltip-arrow-fill')).toBe('');

    for (const svg of [arrowBorder, arrowFill]) {
      expect(svg.getAttribute('class')).toContain('crm-ui-kit-theme-');
      expect(getVariable(svg, '--crm-ui-kit-tooltip-arrow-fill')).toBe(
        TooltipArrowTheme['--crm-ui-kit-tooltip-arrow-fill']
      );
    }

    expect(trigger.className).toBe('');
  });

  it('passes the z-index of the theme to the popper wrapper', () => {
    const customTheme: TooltipContentThemeType = {
      ...TooltipContentTheme,
      '--crm-ui-kit-tooltip-content-z-index': '999',
    };
    const styles = document.createElement('style');

    /**
     * Jest maps CSS modules to class names only, and Radix reads the computed
     * style of the content.
     */
    styles.textContent = readStyles('Content/TooltipContent.module.css');
    document.head.append(styles);

    render(
      <Tooltip.Root isOpen>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={customTheme}>Hint</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const content = getVisibleContent()!;

    /**
     * jsdom does not resolve `var()`.
     */
    expect(content.parentElement!.style.zIndex).toBe(
      'var(--crm-ui-kit-tooltip-content-z-index)'
    );
    expect(getVariable(content, '--crm-ui-kit-tooltip-content-z-index')).toBe(
      '999'
    );

    styles.remove();
  });
});

describe('Tooltip parts', () => {
  itFollowsComponentContract({
    component: Tooltip.Content,
    displayName: 'Tooltip.Content',
    props: { theme: TooltipContentTheme, children: 'Hint' },
    wrapper: ({ children }) => (
      <Tooltip.Root isOpen>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>{children}</Tooltip.Portal>
      </Tooltip.Root>
    ),
  });

  /**
   * `itFollowsComponentContract` expects a part to have a class of its own,
   * and the trigger has none.
   */
  it('trigger passes ref, className and rest props to the button', () => {
    const ref = React.createRef<HTMLButtonElement>();

    render(
      <Tooltip.Root>
        <Tooltip.Trigger ref={ref} className="custom" data-custom="">
          Trigger
        </Tooltip.Trigger>
      </Tooltip.Root>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    expect(Tooltip.Trigger.displayName).toBe('Tooltip.Trigger');
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveClass('custom', { exact: true });
    expect(trigger).toHaveAttribute('data-custom');
  });

  it('content opens on the side from the prop', () => {
    render(
      <Tooltip.Root isOpen>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme} side="right">
            Hint
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    expect(getVisibleContent()).toHaveAttribute('data-side', 'right');
  });

  it('content renders its child with asChild', () => {
    render(
      <Tooltip.Root isOpen>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme} asChild>
            <section>Hint</section>
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const content = getVisibleContent();

    expect(content?.tagName).toBe('SECTION');
    expect(content).toHaveClass('content');
  });

  it('click on the content does not reach the parents of the trigger', async () => {
    const user = userEvent.setup();
    const onParentClick = jest.fn();
    const onContentClick = jest.fn();
    const Row = (props: React.ComponentProps<'div'>) => <div {...props} />;

    render(
      <Row onClick={onParentClick}>
        <Tooltip.Root isDefaultOpen>
          <Tooltip.Trigger>Trigger</Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content
              theme={TooltipContentTheme}
              onClick={onContentClick}
            >
              Hint
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Row>
    );

    await user.click(getVisibleContent()!);

    expect(onContentClick).toHaveBeenCalledTimes(1);
    expect(onContentClick.mock.calls[0][0].defaultPrevented).toBe(false);
    expect(onParentClick).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Trigger' }));

    expect(onParentClick).toHaveBeenCalledTimes(1);
  });

  it('arrow puts className and ref on the fill and borderClassName on the border', () => {
    const ref = React.createRef<SVGSVGElement>();

    render(
      <Tooltip.Root isOpen>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>
            Hint
            <Tooltip.Arrow
              ref={ref}
              theme={TooltipArrowTheme}
              className="custom-fill"
              borderClassName="custom-border"
            />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const [border, fill] = getVisibleContent()!.querySelectorAll('svg');

    expect(Tooltip.Arrow.displayName).toBe('Tooltip.Arrow');
    expect(ref.current).toBe(fill);
    expect(fill).toHaveClass('arrow', 'custom-fill');
    expect(fill).not.toHaveClass('custom-border');
    expect(border).toHaveClass('arrow_border', 'custom-border');
    expect(border).not.toHaveClass('custom-fill');
  });
});

describe('Tooltip on touch', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  const renderTouchTooltip = (rootProps?: Partial<TooltipRootProps>) => {
    const onClick = jest.fn();

    const renderTree = (props?: Partial<TooltipRootProps>) => (
      <Tooltip.Root {...props}>
        <Tooltip.Trigger onClick={onClick}>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const { rerender } = render(renderTree(rootProps));

    return {
      onClick,
      rerenderWith: (props: Partial<TooltipRootProps>) =>
        rerender(renderTree(props)),
      trigger: screen.getByRole('button', { name: 'Trigger' }),
    };
  };

  /**
   * jsdom has no PointerEvent, so `pointerType` is set on a plain MouseEvent.
   */
  const firePointer = (
    element: HTMLElement,
    type: 'pointerdown' | 'pointerup' | 'pointercancel',
    pointerType: string
  ) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true });

    Object.defineProperty(event, 'pointerType', { value: pointerType });
    fireEvent(element, event);
  };

  /**
   * A pointer click has `detail` 1; `fireEvent.click` defaults to 0, which
   * is a keyboard click.
   */
  const firePointerClick = (element: HTMLElement) =>
    fireEvent.click(element, { detail: 1 });

  const tap = (element: HTMLElement) => {
    firePointer(element, 'pointerdown', 'touch');
    firePointer(element, 'pointerup', 'touch');
    firePointerClick(element);
  };

  it('first tap opens the tooltip without activating the trigger', async () => {
    const { onClick, trigger } = renderTouchTooltip();

    tap(trigger);

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Hint');
    expect(onClick).not.toHaveBeenCalled();

    tap(trigger);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('first tap does not run the default action of the trigger', async () => {
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );

    render(
      <form onSubmit={onSubmit}>
        <Tooltip.Root>
          <Tooltip.Trigger type="submit">Trigger</Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </form>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    tap(trigger);

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    tap(trigger);

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('second tap activates the trigger and closes the tooltip', async () => {
    const { onClick, trigger } = renderTouchTooltip();

    tap(trigger);
    await screen.findByRole('tooltip');

    tap(trigger);

    expect(onClick).toHaveBeenCalledTimes(1);
    await expectClosed();
  });

  it('tap on the content keeps the tooltip open', async () => {
    const { trigger } = renderTouchTooltip();

    tap(trigger);
    trigger.focus();
    await screen.findByRole('tooltip');

    const content = getVisibleContent()!;

    firePointer(content, 'pointerdown', 'touch');
    trigger.blur();
    await flushTimers();

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('blur after the one caused by a tap on the content closes the tooltip', async () => {
    const { trigger } = renderTouchTooltip();

    act(() => {
      trigger.focus();
    });
    await screen.findByRole('tooltip');

    firePointer(getVisibleContent()!, 'pointerdown', 'touch');
    firePointer(getVisibleContent()!, 'pointerup', 'touch');
    act(() => {
      trigger.blur();
    });
    await flushTimers();

    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    act(() => {
      trigger.focus();
    });
    act(() => {
      trigger.blur();
    });

    await expectClosed();
  });

  it('mouse press on the content keeps the tooltip open on blur', async () => {
    const { trigger } = renderTouchTooltip();

    act(() => {
      trigger.focus();
    });
    await screen.findByRole('tooltip');

    firePointer(getVisibleContent()!, 'pointerdown', 'mouse');
    act(() => {
      trigger.blur();
    });
    await flushTimers();

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it.each(['pointerup', 'pointercancel'] as const)(
    'blur after the mouse press on the content ends with %s closes the tooltip',
    async (type) => {
      const { trigger } = renderTouchTooltip();

      act(() => {
        trigger.focus();
      });
      await screen.findByRole('tooltip');

      firePointer(getVisibleContent()!, 'pointerdown', 'mouse');
      firePointer(document.body, type, 'mouse');
      act(() => {
        trigger.blur();
      });

      await waitFor(() => {
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
      });
    }
  );

  it('prevented click capture leaves the first tap to the consumer', async () => {
    const onClick = jest.fn();
    let isPrevented = true;

    render(
      <Tooltip.Root>
        <Tooltip.Trigger
          onClick={onClick}
          onClickCapture={(event) => {
            if (isPrevented) {
              event.preventDefault();
            }
          }}
        >
          Trigger
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    tap(trigger);
    await flushTimers();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    isPrevented = false;
    tap(trigger);

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('runs the handlers of the consumer next to its own', async () => {
    const handlers = {
      onPointerDown: jest.fn(),
      onPointerCancel: jest.fn(),
      onClickCapture: jest.fn(),
      onFocus: jest.fn(),
      onBlur: jest.fn(),
    };
    const onContentPointerDown = jest.fn();

    render(
      <Tooltip.Root>
        <Tooltip.Trigger {...handlers}>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            theme={TooltipContentTheme}
            onPointerDownCapture={onContentPointerDown}
          >
            Hint
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });
    await screen.findByRole('tooltip');
    firePointer(getVisibleContent()!, 'pointerdown', 'mouse');
    act(() => {
      trigger.blur();
    });
    firePointerClick(trigger);

    expect(
      [...Object.values(handlers), onContentPointerDown].map(
        (handler) => handler.mock.calls.length
      )
    ).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it('trigger blur without a tap on the content closes the tooltip', async () => {
    const { trigger } = renderTouchTooltip();

    tap(trigger);
    act(() => {
      trigger.focus();
    });
    await screen.findByRole('tooltip');

    act(() => {
      trigger.blur();
    });

    await waitFor(() => {
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });
  });

  it('tap on a disabled tooltip activates the trigger', async () => {
    const { onClick, trigger } = renderTouchTooltip({ isDisabled: true });

    tap(trigger);
    await flushTimers();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('tap that focuses the trigger opens the tooltip once', async () => {
    const onOpenChange = jest.fn();
    const { trigger } = renderTouchTooltip({ onOpenChange });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointerup', 'touch');
    act(() => {
      trigger.focus();
    });
    firePointerClick(trigger);

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('tap on another trigger closes the open tooltip', async () => {
    render(
      <>
        {['A', 'B'].map((name) => (
          <Tooltip.Root key={name}>
            <Tooltip.Trigger>{name}</Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                theme={TooltipContentTheme}
              >{`Hint ${name}`}</Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        ))}
      </>
    );

    tap(screen.getByRole('button', { name: 'A' }));
    expect(
      await screen.findByRole('tooltip', { name: 'Hint A' })
    ).toBeInTheDocument();

    tap(screen.getByRole('button', { name: 'B' }));
    expect(
      await screen.findByRole('tooltip', { name: 'Hint B' })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.queryByRole('tooltip', { name: 'Hint A' })
      ).not.toBeInTheDocument();
    });
  });

  it('tap on a controlled tooltip activates the trigger', async () => {
    const onOpenChange = jest.fn();
    const { onClick, trigger } = renderTouchTooltip({
      isOpen: false,
      onOpenChange,
    });

    tap(trigger);
    await flushTimers();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalledWith(true);

    act(() => {
      trigger.focus();
    });

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('mouse click activates the trigger', async () => {
    const { onClick, trigger } = renderTouchTooltip();

    firePointer(trigger, 'pointerdown', 'mouse');
    firePointerClick(trigger);
    await flushTimers();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('click after a cancelled touch activates the trigger', async () => {
    const { onClick, trigger } = renderTouchTooltip();

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    firePointerClick(trigger);
    await flushTimers();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('focus after a cancelled touch opens the tooltip once', async () => {
    const onOpenChange = jest.fn();
    const { trigger } = renderTouchTooltip({ onOpenChange });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('focus after a cancelled touch with a prevented pointerdown opens the tooltip once', async () => {
    const onOpenChange = jest.fn();

    render(
      <Tooltip.Root onOpenChange={onOpenChange}>
        <Tooltip.Trigger onPointerDown={(event) => event.preventDefault()}>
          Trigger
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it.each([
    ['a cancelled touch', undefined],
    [
      'a cancelled touch with a prevented pointerdown',
      (event: React.PointerEvent) => event.preventDefault(),
    ],
  ])(
    'focus after %s closes another open tooltip once',
    async (_, onPointerDown) => {
      const onOtherOpenChange = jest.fn();
      const onTooltipOpenEvent = jest.fn();

      render(
        <>
          <Tooltip.Root>
            <Tooltip.Trigger onPointerDown={onPointerDown}>
              Trigger
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content theme={TooltipContentTheme}>
                Hint
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
          <Tooltip.Root isDefaultOpen onOpenChange={onOtherOpenChange}>
            <Tooltip.Trigger>Other</Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content theme={TooltipContentTheme}>
                Other hint
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </>
      );

      await screen.findByRole('tooltip', { name: 'Other hint' });

      const trigger = screen.getByRole('button', { name: 'Trigger' });

      document.addEventListener('tooltip.open', onTooltipOpenEvent);

      try {
        firePointer(trigger, 'pointerdown', 'touch');
        firePointer(trigger, 'pointercancel', 'touch');
        act(() => {
          trigger.focus();
        });

        expect(
          await screen.findByRole('tooltip', { name: 'Hint' })
        ).toBeInTheDocument();
        expect(onTooltipOpenEvent).toHaveBeenCalledTimes(1);
        expect(onOtherOpenChange.mock.calls).toEqual([[false]]);
      } finally {
        document.removeEventListener('tooltip.open', onTooltipOpenEvent);
      }
    }
  );

  it('focus after a cancelled touch opens the tooltip when a later prevented touch was cancelled too', async () => {
    const onOpenChange = jest.fn();
    let isPointerDownPrevented = false;

    render(
      <Tooltip.Root onOpenChange={onOpenChange}>
        <Tooltip.Trigger
          onPointerDown={(event) => {
            if (isPointerDownPrevented) {
              event.preventDefault();
            }
          }}
        >
          Trigger
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    isPointerDownPrevented = true;
    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('focus after a cancelled touch opens the tooltip once when another pointer was released first', async () => {
    const onOpenChange = jest.fn();
    const { trigger } = renderTouchTooltip({ onOpenChange });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(document.body, 'pointerup', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('prevented focus after a cancelled touch does not open the tooltip', async () => {
    const onOpenChange = jest.fn();

    render(
      <Tooltip.Root onOpenChange={onOpenChange}>
        <Tooltip.Trigger onFocus={(event) => event.preventDefault()}>
          Trigger
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });
    await flushTimers();

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent(trigger, new MouseEvent('pointermove', { bubbles: true }));

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('focus after a cancelled touch does not open a disabled tooltip', async () => {
    const onOpenChange = jest.fn();
    const onTooltipOpenEvent = jest.fn();
    const { trigger, rerenderWith } = renderTouchTooltip({
      isDisabled: true,
      onOpenChange,
    });

    document.addEventListener('tooltip.open', onTooltipOpenEvent);

    try {
      firePointer(trigger, 'pointerdown', 'touch');
      firePointer(trigger, 'pointercancel', 'touch');
      act(() => {
        trigger.focus();
      });
      await flushTimers();

      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(onTooltipOpenEvent).not.toHaveBeenCalled();

      act(() => {
        trigger.blur();
      });
      rerenderWith({ onOpenChange });
      firePointer(trigger, 'pointerdown', 'touch');
      firePointer(trigger, 'pointercancel', 'touch');
      act(() => {
        trigger.focus();
      });

      expect(await screen.findByRole('tooltip')).toBeInTheDocument();
      expect(onOpenChange.mock.calls).toEqual([[true]]);
      expect(onTooltipOpenEvent).toHaveBeenCalledTimes(1);
    } finally {
      document.removeEventListener('tooltip.open', onTooltipOpenEvent);
    }
  });

  it('focus after a cancelled touch does not reopen an open tooltip', async () => {
    const onOpenChange = jest.fn();
    const { trigger, rerenderWith } = renderTouchTooltip({
      isOpen: true,
      onOpenChange,
    });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });
    await flushTimers();

    expect(onOpenChange).not.toHaveBeenCalledWith(true);

    act(() => {
      trigger.blur();
    });
    rerenderWith({ isOpen: false, onOpenChange });
    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('focus after a cancelled touch requests opening a controlled tooltip once', async () => {
    const onOpenChange = jest.fn();
    const { trigger } = renderTouchTooltip({ isOpen: false, onOpenChange });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });
    await flushTimers();

    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('focus after a cancelled touch and a later pointerup opens the tooltip once', async () => {
    const onOpenChange = jest.fn();
    const { trigger } = renderTouchTooltip({ onOpenChange });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    firePointer(document.body, 'pointerup', 'touch');
    act(() => {
      trigger.focus();
    });

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('unmount during a press removes the document pointerup listener', () => {
    const addEventListener = jest.spyOn(document, 'addEventListener');
    const removeEventListener = jest.spyOn(document, 'removeEventListener');

    const { unmount } = render(
      <Tooltip.Root>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>Hint</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    addEventListener.mockClear();
    firePointer(trigger, 'pointerdown', 'touch');

    const pointerUpListeners = addEventListener.mock.calls
      .filter(([type]) => type === 'pointerup')
      .map(([, listener]) => listener);

    unmount();

    const removedListeners = removeEventListener.mock.calls
      .filter(([type]) => type === 'pointerup')
      .map(([, listener]) => listener);

    expect(pointerUpListeners.length).toBeGreaterThan(0);
    pointerUpListeners.forEach((listener) =>
      expect(removedListeners).toContain(listener)
    );
  });

  it('focus after a cancelled touch keeps the focus handlers of an asChild trigger', async () => {
    const onTabChange = jest.fn();

    render(
      <Tabs theme={TabsPrimaryTheme} defaultValue="a" onChange={onTabChange}>
        <Tabs.List>
          <Tabs.Trigger value="a">A</Tabs.Trigger>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <Tabs.Trigger value="b">B</Tabs.Trigger>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content theme={TooltipContentTheme}>
                Hint
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tabs.List>
      </Tabs>
    );

    const trigger = screen.getByRole('tab', { name: 'B' });

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    act(() => {
      trigger.focus();
    });

    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    expect(onTabChange).toHaveBeenCalledWith('b');
  });

  it('focus during a touch after a cancelled one does not open the tooltip', async () => {
    const { trigger } = renderTouchTooltip();

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointercancel', 'touch');
    firePointer(trigger, 'pointerdown', 'touch');
    act(() => {
      trigger.focus();
    });
    await flushTimers();

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('keyboard click after a touch without a click activates the trigger', async () => {
    const { onClick, trigger } = renderTouchTooltip();

    firePointer(trigger, 'pointerdown', 'touch');
    firePointer(trigger, 'pointerup', 'touch');
    fireEvent.click(trigger, { detail: 0 });
    await flushTimers();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
