/**
 * Focuses the day in the tab order of the calendar grid, or the grid itself
 * when no day is available.
 */
export const focusActiveDay = (grid: HTMLElement, options?: FocusOptions) => {
  (
    grid.querySelector<HTMLElement>('button[data-day][tabindex="0"]') ?? grid
  ).focus(options);
};
