# DatePicker

Use a button to open a calendar for a single date or an inclusive range. The root owns the selection and popup visibility and has no theme: `Button`, `Icon`, `Content` and `Calendar` each take their own. Render the calendar directly inside the root for an inline picker.

```tsx
import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
  DatePickerIconTheme,
} from '@kommo-crm/crm-react-ui-kit/DatePicker';

const labels = {
  months: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
};

<DatePicker defaultValue="2026-10-06">
  <DatePicker.Trigger asChild>
    <DatePicker.Button theme={DatePickerButtonTheme} aria-label="Travel date">
      <DatePicker.Icon theme={DatePickerIconTheme} />
      <DatePicker.Value format="MM/DD/YYYY" />
    </DatePicker.Button>
  </DatePicker.Trigger>
  <DatePicker.Content
    theme={DatePickerContentTheme}
    aria-label="Choose a travel date"
  >
    <DatePicker.Calendar theme={DatePickerCalendarTheme} labels={labels} />
  </DatePicker.Content>
</DatePicker>;
```

## Trigger and field

`DatePicker.Trigger` renders a button. Pass text, an icon or both as children. With `asChild`, supply one focusable button component that forwards its props and ref. An icon-only trigger needs an accessible name. The trigger anchors the dialog and receives focus after selection or Escape, and when your own control inside the dialog closes it through `isOpen`.

`DatePicker.Button` is the supplied button styled as a field. Activate it to pick from the calendar. Typing and pasting leave the value unchanged. Compose it from `DatePicker.Icon`, a decorative calendar icon, and `DatePicker.Value`, the formatted selection. Change their order or omit the icon as needed. Children of either part replace its icon or text. The icon stands in the middle of the text line next to it, and in an empty field in the middle of the field. Put your own text into `DatePicker.Value` rather than next to it: a field named by `aria-label` or a label reads the text of this part as its description.

```tsx
<DatePicker.Trigger asChild>
  <DatePicker.Button
    theme={DatePickerButtonTheme}
    aria-label="Reporting period"
  >
    <DatePicker.Value format="YYYY-MM-DD" />
    <DatePicker.Icon theme={DatePickerIconTheme} />
  </DatePicker.Button>
</DatePicker.Trigger>
```

`DatePicker.Value` also works in your own trigger, where it inherits the text color and font. Pass the user's date format to its `format` prop. Supported formats are `DD.MM.YYYY` (default), `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY/MM/DD` and `YYYY-MM-DD`. Changing the format reformats both ends of a range and preserves the selection. A range uses the separator `-`. The field is visually empty when its value is null.

## Selection and calendar

Single selection uses a Gregorian calendar date in `YYYY-MM-DD` format. Range mode uses an object with inclusive `start` and `end` dates. Use `value` and `onChange` for a controlled picker or `defaultValue` for an uncontrolled one. Pass `null` for an empty selection. No built-in control clears the value: render your own and pass `null` as `value`. The first day of a range starts a draft. The second commits the ordered range, including a one-day range if both dates match.

```tsx
<DatePicker
  mode="range"
  minDate="2026-10-05"
  maxDate="2026-10-20"
  maxRangeDays={7}
  defaultValue={{ start: '2026-10-06', end: '2026-10-10' }}
>
  <DatePicker.Calendar
    theme={DatePickerCalendarTheme}
    labels={labels}
    weekStart={0}
    captionFormat="month"
  />
</DatePicker>
```

`weekStart` sets the first column, from 0 (Sunday) through 6 (Saturday), and defaults to 1 (Monday). The caption shows the month and year by default. With `captionFormat="month"`, the grid's accessible name still includes the year.

An empty calendar opens on today. Pass `defaultVisibleDate` to open it on another day, for example to open the "to" field in the month of the "from" field:

```tsx
<DatePicker.Calendar
  theme={DatePickerCalendarTheme}
  labels={labels}
  defaultVisibleDate={from ?? undefined}
/>
```

The prop sets the visible month and the day that takes focus. It selects nothing and does not call `onChange`. A selected date, or the start of a selected range, takes priority. A day outside `minDate` and `maxDate` gives way to the nearest available one, and an impossible date is ignored. A popup reads the prop on every opening. An inline calendar reads it when it mounts and when its value is reset to `null`.

Pass `onVisibleMonthChange` to follow the month on screen, for example to load data for its days:

```tsx
<DatePicker.Calendar
  theme={DatePickerCalendarTheme}
  labels={labels}
  onVisibleMonthChange={(month) => loadSlots(month)}
/>
```

The callback gets the month in `YYYY-MM` format. It runs when the calendar mounts, so a popup reports its month on every opening, and then each time another month is shown: by an arrow, a key, a new value or new limits. Selecting a day of the same month does not call it.

`labels` holds the texts of the calendar: month names from January, short weekday names from Sunday whatever the value of `weekStart`, and the accessible names of the two month arrows. The kit has no built-in translations, so all four fields are required. Build the object once in the application and pass it to every calendar. The dialog takes its name from `aria-label` of `DatePicker.Content`, which is required too. Each day button has its full ISO date as its accessible name, for example `2026-01-05`.

`minDate` and `maxDate` are inclusive. In range mode, `maxRangeDays` counts both endpoints. Limits that contradict each other, an impossible date and a `maxRangeDays` below one leave no day to select. With the limits above, choosing October 10 allows October 5 through 16 for the second day.

## Content and keyboard

Place one trigger and one popup in the same root. Keep `DatePicker.Content` rendered while the popup is closed: without it the trigger does not open anything. Supply `isOpen` and `onOpenChange` to control visibility or `isDefaultOpen` to start open. The non-modal dialog aligns to the trigger with a 2 px gap. It prefers the space below, then the space above. When neither side fits the whole calendar, it opens below and scrolls the nearest scrollable container to reveal the calendar, but never moves the trigger out of view.

The popup is rendered at the end of the body with `position: fixed` and `z-index: 1000`. In a window with a higher `z-index` it rises to the window by itself. To show it over another layer, change `--crm-ui-kit-date-picker-content-z-index` in `DatePickerContentTheme`.

Enter, Space or Alt+Arrow Down opens the calendar. Arrow keys move by day or week, Home and End move to the bounds of the configured week, and Page Up and Page Down change the month. Selecting a date or completing a range closes the popup. Escape discards an unfinished range and restores focus to the trigger. Clicking outside dismisses the calendar and leaves focus with the clicked control. If that control does not take focus and leaves it inside the calendar, focus returns to the trigger. A press that starts inside the calendar and ends outside leaves it open. Holding Escape closes nested popups one after another. Inside a modal of the kit, Escape and a click on the backdrop close only the calendar. A click on the `<label>` of an open field closes the calendar and opens it again, as in `Select`. An inline calendar stays visible after selection.

Tab from the last control of the popup closes it and moves focus to the control that follows the trigger on the page. Shift+Tab from the first control closes it and focuses the trigger.

A widget that mounts its own React and its own copy of the kit on a page with another React root passes `identifierPrefix` to `createRoot`. Without it, both roots generate the same ids, and the field of one root can read the description of the other.
