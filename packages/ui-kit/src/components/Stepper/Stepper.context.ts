import { createComponentContext } from '@ui-kit/lib/react';

import type { StepperContextProps } from './Stepper.props';

const DISPLAY_NAME = 'Stepper';

const [StepperProvider, useStepperContext] =
  createComponentContext<StepperContextProps>(DISPLAY_NAME);

export { StepperProvider, useStepperContext, DISPLAY_NAME };
