# `Stepper` Component Usage Documentation

A compound component that shows the progress of a multi-step process: the steps are numbered in order, the steps before the current one are completed, and the user can return to the steps that are available.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Basic Usage](#basic-usage)
- [Component API](#component-api)
- [Controlled and Uncontrolled Modes](#controlled-and-uncontrolled-modes)
- [Theming](#theming)
- [Accessibility](#accessibility)
- [Notes](#notes)

## Overview

`Stepper` consists of two parts:

- `Stepper` — the root: an ordered list that knows which step is current and sets the space between the steps
- `Stepper.Item` — a single step; the consumer passes its value and label, and the kit draws the number, the check of a completed step and the arrow before the step

The number, the check and the arrow are not separate parts: their look and order come from the design, so a consumer has nothing to compose there. Their variables are in the theme of `Stepper.Item`.

## Installation

```typescript
import {
  Stepper,
  StepperItemTheme,
  StepperPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Stepper';
```

## Basic Usage

```tsx
import { useState } from 'react';
import {
  Stepper,
  StepperItemTheme,
  StepperPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Stepper';

const steps = [
  { value: 'plan', label: 'Plan' },
  { value: 'details', label: 'Details' },
  { value: 'payment', label: 'Payment' },
  { value: 'review', label: 'Review' },
];
const visitedValues = ['plan', 'details', 'payment'];

function Checkout() {
  const [step, setStep] = useState('details');

  return (
    <Stepper
      aria-label="Checkout steps"
      theme={StepperPrimaryTheme}
      value={step}
      visitedValues={visitedValues}
      onChange={setStep}
    >
      {steps.map(({ value, label }) => (
        <Stepper.Item key={value} value={value} theme={StepperItemTheme}>
          {label}
        </Stepper.Item>
      ))}
    </Stepper>
  );
}
```

## Component API

### [Stepper](./Stepper.tsx)

The root component. Renders an `ol` with `role="list"`; `ref`, `className` and the native attributes go to it.

| Prop                   | Type                      | Default | Description                                                                                 |
| ---------------------- | ------------------------- | ------- | ------------------------------------------------------------------------------------------- |
| `theme`                | `StepperThemeType`        | —       | **Required.** Object with CSS theme properties                                              |
| `children`             | `ReactNode`               | —       | **Required.** `Stepper.Item` elements in display order                                      |
| `value`                | `string`                  | —       | The current step in controlled mode                                                         |
| `visitedValues`        | `readonly string[]`       | `[]`    | Steps after the current one that can be selected, in controlled mode                        |
| `defaultValue`         | `string`                  | —       | The current step on the first render in uncontrolled mode                                   |
| `defaultVisitedValues` | `readonly string[]`       | `[]`    | Steps after `defaultValue` that can be selected from the first render, in uncontrolled mode |
| `onChange`             | `(value: string) => void` | —       | Called with the selected step. Selecting the current step does not call it                  |

`Stepper` is generic over the step values and takes their type from `value` and `visitedValues`, or from `defaultValue` and `defaultVisitedValues`. When both are typed as `'plan' | 'details'`, `onChange` gets the same union; a history typed as `string[]` widens it to `string`. A single string literal narrows the type to that one value: pass the union explicitly, `<Stepper<Step> defaultValue="plan">`. TypeScript does not check that the `Stepper.Item` values belong to the union.

### [Stepper.Item](./components/Item/StepperItem.tsx)

A single step. Renders an `li`; `ref`, `className` and the native attributes go to it.

| Prop       | Type                   | Default | Description                                                  |
| ---------- | ---------------------- | ------- | ------------------------------------------------------------ |
| `theme`    | `StepperItemThemeType` | —       | **Required.** Object with CSS theme properties               |
| `value`    | `string`               | —       | **Required.** The value of the step, unique within `Stepper` |
| `children` | `ReactNode`            | —       | **Required.** Label of the step                              |

## Controlled and Uncontrolled Modes

In **controlled** mode the parent stores the current step and the history: pass `value`, `visitedValues` and `onChange`. `Stepper` does not add the steps that were current to `visitedValues`: the parent decides what stays available. Without `onChange` the steps are plain text, and the stepper only shows the progress. To refuse a step for a while, for example during saving, keep `onChange` and leave `value` as it is: when `onChange` disappears, the buttons turn into text and lose the focus.

In **uncontrolled** mode `Stepper` stores both itself: pass `defaultValue` and, if needed, `defaultVisitedValues`. After a return to an earlier step, the step that was current and all steps before it stay available. `onChange` is optional and only reports the change. To start over, change `key`.

To cancel a selection in either mode, call `event.preventDefault()` in `onClickCapture` of `Stepper` or `Stepper.Item`: the step does not change, and `onChange` is not called. A handler in `onClick` is too late: it runs after the selection.

The types do not allow props of both modes together. The mode is chosen on mount and does not change.

## Theming

Each part is styled through CSS custom properties passed as its own `theme` prop. Start from the theme of the part and override the keys you need:

- `StepperPrimaryTheme` of the root sets the space between the steps, `--crm-ui-kit-stepper-spacing`
- `StepperItemTheme` of `Stepper.Item` sets the look of the number, the check, the label and the arrow

The arrow belongs to the step after it: its color, size and the space between it and the number come from the theme of that step. The space before the arrow is the space between the steps.

A theme object must be a stable reference (a module-level constant or a `useMemo` result) — a new object on every render creates a new generated class each time.

## Accessibility

- Pass `aria-label` or `aria-labelledby` to `Stepper`: it names the list, so a screen reader user knows which process the steps belong to
- An available step is a native `button`, reached with `Tab` and selected with `Enter` or `Space`
- The label of the current step has `aria-current="step"`. When the stepper is interactive, the current step stays a button: the focus remains on it after a keyboard selection, and clicking it does nothing
- The number, the check and the arrow are hidden from assistive technology: the list order already gives the position
- The root keeps `role="list"`, which Safari drops from a list without markers

## Notes

- The root reads the step order from its children, so `Stepper.Item` elements may come from arrays, conditions, fragments and wrappers of any depth, such as `<Tooltip><Stepper.Item value="plan" theme={StepperItemTheme}>Plan</Stepper.Item></Tooltip>`. A `Stepper.Item` that another component renders itself, such as `<PlanStep />`, throws an error: the root cannot see it and cannot give it a number
- A wrapper must render its `children` and add no element around them: only `li` elements are allowed in the list
- With a current value that no step has, there is no current step and no completed steps, and the user can select only the visited steps
- Values in `visitedValues` that no step has are ignored
- A step with the `hidden` attribute still counts: the other steps keep their numbers. To remove a step from the process, do not render its `Stepper.Item`
- `Stepper` changes the history only together with the current step, so the history has no callback of its own
