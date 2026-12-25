import React from 'react';
import { render, screen } from '@testing-library/react';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { StagePill, StagePillPrimaryTheme } from '..';

import '@testing-library/jest-dom';

const PIPELINE = 'Sales';
const STAGE = 'Contract discussion';
const COLOR = '#ffce5a';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <StagePill theme={StagePillPrimaryTheme}>{children}</StagePill>
);

const renderStagePill = ({
  pipeline = {},
  stage = {},
}: {
  pipeline?: Partial<React.ComponentProps<typeof StagePill.Pipeline>>;
  stage?: Partial<React.ComponentProps<typeof StagePill.Stage>>;
} = {}) => {
  render(
    <StagePill theme={StagePillPrimaryTheme} data-testid="root">
      <StagePill.Pipeline data-testid="pipeline" {...pipeline}>
        {pipeline.children ?? PIPELINE}
      </StagePill.Pipeline>
      <StagePill.Stage data-testid="stage" backgroundColor={COLOR} {...stage}>
        {stage.children ?? STAGE}
      </StagePill.Stage>
    </StagePill>
  );

  return {
    pipeline: screen.getByTestId('pipeline'),
    stage: screen.getByTestId('stage'),
  };
};

describe('StagePill', () => {
  itFollowsComponentContract({
    component: StagePill,
    displayName: 'StagePill',
    props: { theme: StagePillPrimaryTheme },
  });

  itFollowsComponentContract({
    component: StagePill.Pipeline,
    displayName: 'StagePill.Pipeline',
    props: { children: PIPELINE },
    wrapper,
  });

  itFollowsComponentContract({
    component: StagePill.Stage,
    displayName: 'StagePill.Stage',
    props: { backgroundColor: COLOR, children: STAGE },
    wrapper,
  });

  it('should not be interactive', () => {
    const { pipeline, stage } = renderStagePill();
    const elements = [screen.getByTestId('root'), pipeline, stage];

    elements.forEach((element) => {
      expect(element).not.toHaveAttribute('role');
      expect(element).not.toHaveAttribute('tabindex');
    });
  });

  describe('title', () => {
    it('should repeat the text of each part', () => {
      const { pipeline, stage } = renderStagePill();

      expect(pipeline).toHaveAttribute('title', PIPELINE);
      expect(stage).toHaveAttribute('title', STAGE);
    });

    it.each([
      ['replaced by the title of the consumer', 'Current stage'],
      ['removed by an empty title', ''],
    ])('should be %s', (_, title) => {
      const { pipeline, stage } = renderStagePill({
        pipeline: { title },
        stage: { title },
      });

      expect(pipeline).toHaveAttribute('title', title);
      expect(stage).toHaveAttribute('title', title);
    });

    it('should be absent for an element inside', () => {
      const { pipeline } = renderStagePill({
        pipeline: { children: <b>{PIPELINE}</b> },
      });

      expect(pipeline).not.toHaveAttribute('title');
    });
  });
});
