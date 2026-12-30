import React, { useState, type CSSProperties, type ReactNode } from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { BaseModal, BaseModalDialogTheme } from '@ui-kit/components/BaseModal';
import { ContextMenu } from '@ui-kit/components/ContextMenu';

import { LONG_WORD } from '@ui-kit/tests/e2e/constants';

import {
  Tooltip,
  TooltipArrowTheme,
  TooltipContentTheme,
  type TooltipContentProps,
  type TooltipContentThemeType,
} from '..';

import {
  COVER_TEST_ID,
  CUSTOM_ARROW_BORDER_CLASS_NAME,
  CUSTOM_ARROW_CLASS_NAME,
  CUSTOM_CONTENT_CLASS_NAME,
  STAGE_TEST_ID,
} from './Tooltip.e2e-constants';

export interface TooltipPlaygroundProps {
  /**
   * Stage corner the trigger is pinned to.
   */
  corner: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /**
   * Tooltip text: short or long enough to wrap.
   */
  content: 'short' | 'long';
}

const EDGE_OFFSET_PX = 4;

const STAGE_STYLE: CSSProperties = {
  position: 'relative',
  height: 360,
  outline: '1px dashed currentColor',
};

const TRIGGER_STYLES: Record<TooltipPlaygroundProps['corner'], CSSProperties> =
  {
    'top-left': { top: EDGE_OFFSET_PX, left: EDGE_OFFSET_PX },
    'top-right': { top: EDGE_OFFSET_PX, right: EDGE_OFFSET_PX },
    'bottom-left': { bottom: EDGE_OFFSET_PX, left: EDGE_OFFSET_PX },
    'bottom-right': { bottom: EDGE_OFFSET_PX, right: EDGE_OFFSET_PX },
  };

const CONTENT: Record<TooltipPlaygroundProps['content'], ReactNode> = {
  short: 'Tooltip',
  long: 'A long tooltip text that has to wrap onto several lines because it is wider than the maximum width of the tooltip content',
};

/**
 * The stage sits below the playground header and is the collision boundary,
 * so a trigger pinned to its corner does not overlap the header.
 */
const TooltipStage = ({ corner, content }: TooltipPlaygroundProps) => {
  const [stage, setStage] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setStage} data-testid={STAGE_TEST_ID} style={STAGE_STYLE}>
      <Tooltip.Root isDefaultOpen>
        <Tooltip.Trigger
          style={{ position: 'absolute', ...TRIGGER_STYLES[corner] }}
        >
          Trigger
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            theme={TooltipContentTheme}
            collisionBoundary={stage}
          >
            {CONTENT[content]}
            <Tooltip.Arrow theme={TooltipArrowTheme} />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  );
};

export const TooltipPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<TooltipPlaygroundProps>) => (
  <ComponentPlayground<TooltipPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {(itemProps) => <TooltipStage {...itemProps} />}
  </ComponentPlayground>
);

export const TooltipTouchPlayground = () => {
  const [clickCount, setClickCount] = useState(0);

  return (
    <>
      <Tooltip.Root>
        <Tooltip.Trigger onClick={() => setClickCount((count) => count + 1)}>
          Trigger
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>Tooltip</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
      <output>{clickCount}</output>
    </>
  );
};

export const TooltipTouchPairPlayground = () => (
  <div style={{ display: 'flex', gap: 80, padding: 80 }}>
    {['First', 'Second'].map((name) => (
      <Tooltip.Root key={name}>
        <Tooltip.Trigger>{name}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            theme={TooltipContentTheme}
          >{`${name} tooltip`}</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    ))}
  </div>
);

export interface TooltipSidePlaygroundProps {
  /**
   * Side of the trigger the tooltip opens on.
   */
  side: NonNullable<TooltipContentProps['side']>;
}

export const TooltipSidePlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<TooltipSidePlaygroundProps>) => (
  <ComponentPlayground<TooltipSidePlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {({ side }) => (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 160,
        }}
      >
        <Tooltip.Root isDefaultOpen>
          <Tooltip.Trigger>Trigger</Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content theme={TooltipContentTheme} side={side}>
              Tooltip
              <Tooltip.Arrow theme={TooltipArrowTheme} />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    )}
  </ComponentPlayground>
);

const SCREEN_EDGE_STYLES: Record<
  TooltipSidePlaygroundProps['side'],
  CSSProperties
> = {
  top: { top: 0, left: '50%' },
  right: { top: '50%', right: 0 },
  bottom: { bottom: 0, left: '50%' },
  left: { top: '50%', left: 0 },
};

/**
 * Pins the trigger to the edge of the screen the tooltip opens towards.
 */
export const TooltipScreenEdgePlayground = ({
  side,
}: TooltipSidePlaygroundProps) => (
  <Tooltip.Root isDefaultOpen>
    <Tooltip.Trigger style={{ position: 'fixed', ...SCREEN_EDGE_STYLES[side] }}>
      Trigger
    </Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Content theme={TooltipContentTheme} side={side}>
        Tooltip
        <Tooltip.Arrow theme={TooltipArrowTheme} />
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
);

const LOW_LAYER_THEME: TooltipContentThemeType = {
  ...TooltipContentTheme,
  '--crm-ui-kit-tooltip-content-z-index': '999',
};

export const TooltipCoveredPlayground = ({ isLow }: { isLow: boolean }) => (
  <div style={{ padding: 80 }}>
    <Tooltip.Root isDefaultOpen>
      <Tooltip.Trigger>Trigger</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content theme={isLow ? LOW_LAYER_THEME : TooltipContentTheme}>
          Tooltip
          <Tooltip.Arrow theme={TooltipArrowTheme} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
    <div
      data-testid={COVER_TEST_ID}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999998,
        background: 'white',
      }}
    />
  </div>
);

export const TooltipInContextMenuPlayground = () => (
  <ContextMenu.Root mode="click" isDefaultOpen>
    <ContextMenu.Trigger>Menu</ContextMenu.Trigger>
    <ContextMenu.Portal>
      <ContextMenu.Content>
        <ContextMenu.Item>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <span>Archive</span>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content theme={TooltipContentTheme} side="bottom">
                Tooltip
                <Tooltip.Arrow theme={TooltipArrowTheme} />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </ContextMenu.Item>
        <ContextMenu.Item>Edit</ContextMenu.Item>
        <ContextMenu.Item>Delete</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Portal>
  </ContextMenu.Root>
);

export const TooltipInModalPlayground = () => (
  <BaseModal.Root isDefaultOpen>
    <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Example">
      <div style={{ padding: 40 }}>
        <Tooltip.Root>
          <Tooltip.Trigger>Trigger</Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content theme={TooltipContentTheme}>
              Tooltip
              <Tooltip.Arrow theme={TooltipArrowTheme} />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    </BaseModal.Dialog>
  </BaseModal.Root>
);

export const TooltipScrollPlayground = ({ isOpen }: { isOpen?: true }) => {
  const [calls, setCalls] = useState<boolean[]>([]);

  return (
    <div style={{ height: 3000, padding: 200 }}>
      <Tooltip.Root
        isOpen={isOpen}
        onOpenChange={(next) => setCalls((current) => [...current, next])}
      >
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content theme={TooltipContentTheme}>Tooltip</Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
      <output>{calls.join(', ')}</output>
    </div>
  );
};

export const TooltipLongWordPlayground = () => (
  <div style={{ padding: 200 }}>
    <Tooltip.Root isDefaultOpen>
      <Tooltip.Trigger>Trigger</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content theme={TooltipContentTheme}>
          {LONG_WORD}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  </div>
);

const CUSTOM_STYLES = `
  .${CUSTOM_CONTENT_CLASS_NAME} { padding: 20px; }
  .${CUSTOM_ARROW_CLASS_NAME} { fill: rgb(1, 2, 3); }
  .${CUSTOM_ARROW_BORDER_CLASS_NAME} { fill: rgb(4, 5, 6); }
`;

export const TooltipCustomClassPlayground = () => (
  <div style={{ padding: 200 }}>
    <style>{CUSTOM_STYLES}</style>
    <Tooltip.Root isDefaultOpen>
      <Tooltip.Trigger>Trigger</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          theme={TooltipContentTheme}
          className={CUSTOM_CONTENT_CLASS_NAME}
        >
          Tooltip
          <Tooltip.Arrow
            theme={TooltipArrowTheme}
            className={CUSTOM_ARROW_CLASS_NAME}
            borderClassName={CUSTOM_ARROW_BORDER_CLASS_NAME}
          />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  </div>
);
