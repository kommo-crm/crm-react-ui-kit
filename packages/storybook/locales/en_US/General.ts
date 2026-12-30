export default {
  /**
   * Used in sidebar
   */
  'Docs': 'Docs',
  'Usage': 'Usage',
  'Themes': 'Themes',
  'Typography': 'Typography',
  'Components': 'Components',
  'Layout': 'Layout',
  'Default': 'Default',
  'Method': 'Method',
  'Sizes': 'Sizes',
  'Ellipsis': 'Ellipsis',
  'Loading': 'Loading',
  'Icons': 'Icons',
  'Refs': 'Refs',
  'Uncontrolled': 'Uncontrolled',
  'Checked Styles': 'Checked Styles',
  'States': 'States',
  'Vertical': 'Vertical',
  'Multi Select': 'Multi Select',
  'Invalid Placement': 'Invalid Placement',
  'Group': 'Group',
  'With Description': 'With Description',
  'With Icons': 'With Icons',
  'Centered': 'Centered',
  'Custom Themes': 'Custom Themes',
  'Autosize': 'Autosize',
  'Directions': 'Directions',
  'Modes': 'Modes',
  'Vertical Menu': 'Vertical Menu',
  'Stage Colors': 'Stage Colors',
  'Areas': 'Areas',
  'Collision': 'Collision',
  'Controlled': 'Controlled',
  'Type': 'Type',

  /**
   * Used in docs
   */
  'Design tokens': 'Design tokens',
  'Numeric values': 'Numeric values',
  'Name': 'Name',
  'Description': 'Description',
  'Value': 'Value',
  'Props': 'Props',
  'Parameters': 'Parameters',
  'Component logic': 'Component logic',
  'Page markup': 'Page markup',
  'Theme details': 'Theme details',

  /**
   * Components
   */

  /**
   * Text
   */
  'Plain text': 'Plain text',
  'Long text that will be truncated.': 'Long text that will be truncated.',

  /**
   * Button
   */
  'Go to Dashboard': 'Go to Dashboard',
  'Success Ref': 'Success Ref',
  'Invalid Ref': 'Invalid Ref',
  'Data Attributes (Public API)': 'Data attributes (public API)',
  'button-data-highlighted-description':
    'The button uses the `data-highlighted` attribute as a public API to control its highlighted state externally. When this attribute is added to the `<button>` element, the button will display in its **hover state** (applying the `--crm-ui-kit-button-hover-*` theme variables), even if the cursor is not hovering over it.',
  'button-data-highlighted-usage':
    'This is useful when the button is part of a composite component (e.g., a dropdown trigger) and needs to remain visually highlighted while its associated panel is open.',

  /**
   * Checkbox
   */
  'Mark': 'Mark',
  'Indeterminate': 'Indeterminate',
  'Disabled': 'Disabled',
  'Invalid': 'Invalid',
  'Check': 'Check',

  /**
   * CheckboxGroup
   */
  'Select All': 'Select All',
  'Left': 'Left',
  'Top': 'Top',
  'Right': 'Right',

  /**
   * FilterTabs
   */
  'One': 'One',
  'Two': 'Two',
  'Three': 'Three',
  'Four': 'Four',

  /**
   * Label
   */
  'How can our partners help you?': 'How can our partners help you?',
  'Tell us about yourself': 'Tell us about yourself',
  'Provide more information': 'Provide more information',
  'Label text': 'Label text',
  'Minimize chat apps within a single button':
    'Minimize chat apps within a single button',

  /**
   * Select
   */
  'Really very long option':
    'Really very loooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooong option',
  'Custom items with icons': 'Custom items with icons',
  'With preselected item': 'With preselected item',
  'With Placeholder': 'With Placeholder',
  'Option': 'Option',
  'Select an option': 'Select an option',
  'Search': 'Search',
  'Bot': 'Bot',
  'Currency': 'Currency',
  "Couldn't load data.": "Couldn't load data.",
  'No bot selected': 'No bot selected',
  'No options found': 'No options found',
  'Try again': 'Try again',
  'Currency used for international transfers':
    'Currency used for international transfers',
  'Leads': 'Leads',
  'Date': 'Date',
  'Stage': 'Stage',
  'Source': 'Source',
  'Contact': 'Contact',
  'Contact name': 'Contact name',
  'Phone': 'Phone',
  'Email': 'Email',
  'Company': 'Company',
  'Company name': 'Company name',
  'Website': 'Website',
  'Address': 'Address',
  'Products': 'Products',
  'Product name': 'Product name',
  'Price': 'Price',
  'Quantity': 'Quantity',
  'Customers': 'Customers',
  'Next purchase': 'Next purchase',
  'Purchase amount': 'Purchase amount',
  'Field': 'Field',
  'No field selected': 'No field selected',
  'Fields of the contact linked to the lead':
    'Fields of the contact linked to the lead',
  'Groups': 'Groups',
  'Sticky Group Titles': 'Sticky Group Titles',
  'Stacked Group Titles': 'Stacked Group Titles',
  'Groups Without Search': 'Groups Without Search',
  'Option Before Groups': 'Option Before Groups',
  'Long Group Titles': 'Long Group Titles',
  'Group Titles With Badges': 'Group Titles With Badges',

  /**
   * Switcher
   */
  'Checked': 'Checked',
  'Click me': 'Click me',

  /**
   * TextArea
   */
  'Required field': 'Required field',

  /**
   * ContextMenu
   */
  'contextmenu-data-attrs-intro':
    'The ContextMenu exposes several `data-*` attributes on its rendered DOM elements. These attributes act as a public API, allowing external code to use them for styling, testing, and integrating with other components.',
  'contextmenu-trigger-highlighted-presence':
    'When the menu is **open** or the trigger is **hovered**',
  'contextmenu-trigger-highlighted-desc':
    "Indicates that the trigger is in an active state, which is useful for keeping it visually highlighted while the menu is open. When a `Button` is used as a child with the `asChild` prop, the button's own `:hover or [data-highlighted]` styles apply automatically.",
  'contextmenu-presence-always': '**Always**',
  'contextmenu-item-data-item-desc':
    'Marker attribute present on every menu item. It is used internally for keyboard navigation and auto-positioning logic. It can also be used in tests and selectors to target specific menu items.',
  'contextmenu-presence-focused-or-submenu':
    'When the item is **focused/hovered** or its **submenu is open**',
  'contextmenu-item-highlighted-desc':
    'Standard Radix highlight attribute. Indicates that the item is currently active — triggered by mouse hover, keyboard focus, or by an open child submenu (`SubRoot`).',
  'contextmenu-presence-non-selectable': 'When `isSelectable={false}`',
  'contextmenu-item-non-selectable-desc':
    'Present on non-selectable items. These items are excluded from the keyboard navigation cycle and auto-positioning calculations, and they do not close the menu when clicked.',
  'contextmenu-checkbox-data-item-desc':
    'Same marker as `Item`. Present on every checkbox item for keyboard navigation and positioning.',
  'contextmenu-checkbox-highlighted-desc':
    'Same behavior as `Item`. Active when highlighted or when a child `SubRoot` is open inside this checkbox item.',
  'contextmenu-radio-data-item-desc':
    'Same marker as `Item`. Present on every radio item for keyboard navigation and positioning.',
  'contextmenu-radio-highlighted-desc':
    'Same behavior as `Item`. Active when highlighted or when a child `SubRoot` is open inside this radio item.',
  'contextmenu-subtrigger-data-item-desc':
    'Marker attribute, same as `Item`. Allows SubTrigger to participate in the keyboard navigation cycle.',
  'contextmenu-subtrigger-highlighted-presence':
    'When the **sub is open** or the item is **highlighted**',
  'contextmenu-subtrigger-highlighted-desc':
    'Keeps the trigger visually active while its submenu is open, or when it is hovered over or focused.',
  'contextmenu-subtrigger-submenu-trigger-desc':
    'Internal marker identifying this element as a submenu trigger. Used by `ItemRightSlot` and `useSubMenu` to detect nested submenus.',
  'contextmenu-subroot-highlighted-presence':
    'When the **SubRoot is open** or item is **highlighted**',
  'contextmenu-subroot-highlighted-desc':
    'Keeps the trigger visually active while its SubRoot menu is shown.',
  'contextmenu-subroot-submenu-trigger-desc':
    'Same marker as `SubTrigger`. Identifies this element as a submenu trigger for internal detection by `ItemRightSlot` and `useSubMenu`.',
  'contextmenu-content-menu-level-value':
    'Number (`1` for root, `2+` for nested)',
  'contextmenu-content-menu-level-desc':
    'Indicates the nesting depth of the menu. Root content is level `1`, each `SubContent` or `SubRoot.Content` increments by one. Used internally for focus-loss detection to determine which menus are open.',
  'Profile': 'Profile',
  'User ID': 'User ID',
  'Settings': 'Settings',
  'Theme': 'Theme',
  'Light': 'Light',
  'Dark': 'Dark',
  'Lead': 'Lead',
  'Edit': 'Edit',
  'Delete': 'Delete',
  'Export to PDF': 'Export to PDF',
  'Enable notifications': 'Enable notifications',
  'Hover me': 'Hover me',

  /**
   * Separator
   */
  '...LightTheme for light background': '...LightTheme for light background',
  '...DarkTheme for dark background': '...DarkTheme for dark background',

  /**
   * List
   */
  'Bulleted': 'Bulleted',
  'Numbered': 'Numbered',
  'List level': 'List level',
  'Bulleted List level': 'Bulleted List level',
  'Numbered List level': 'Numbered List level',
  'Theming with Text component': 'Theming with Text component',
  'List theming description':
    '`List` inherits theme tokens from its parent `Text` component. Pass `theme` to `Text` — the `List` inside picks it up automatically without needing its own `theme` prop.',

  /**
   * Tabs
   */
  'General': 'General',
  'Team': 'Team',
  'Automation': 'Automation',
  'Tabs general content':
    'Workspace name, language, time zone, and date format. These settings apply to all users in the workspace.',
  'Tabs team content':
    'Manage users, groups, and access permissions. Invite teammates and control what they can see and edit.',
  'Tabs automation content':
    'Triggers and bots that automatically move leads and create tasks.',

  /**
   * StagePill
   */
  'Sales': 'Sales',
  'Customer onboarding and support': 'Customer onboarding and support',
  'Waiting for the contract to be signed':
    'Waiting for the contract to be signed',
  'New': 'New',

  /**
   * ColorPill
   */
  'ColorPill': 'ColorPill',
  'Contract discussion': 'Contract discussion',
  'Initial contact': 'Initial contact',
  'Closed - won': 'Closed - won',
  'Paid': 'Paid',
  'Draft': 'Draft',
  'Rejected': 'Rejected',
  'Possible duplicate': 'Possible duplicate',

  /**
   * CheckboxesDropdown
   */
  'Without Search': 'Without Search',
  'With Label': 'With Label',
  'Load More': 'Load More',
  'Custom Option': 'Custom Option',
  'None selected': 'None selected',
  'All': 'All',
  'options': 'options',
  'Select all': 'Select all',
  'Select none': 'Select none',
  'Cities': 'Cities',
  'Select at least one city': 'Select at least one city',
  'Custom time': 'Custom time',
  'Hours': 'Hours',
  'Minutes': 'Minutes',
  '0 h': '0 h',
  '0 m': '0 m',
  'New York': 'New York',
  'Los Angeles': 'Los Angeles',
  'Chicago': 'Chicago',
  'Houston': 'Houston',
  'Phoenix': 'Phoenix',
  'Philadelphia': 'Philadelphia',
  'San Antonio': 'San Antonio',
  'San Diego': 'San Diego',
  'Dallas': 'Dallas',
  'Austin': 'Austin',

  /**
   * ScrollArea
   */
  'Long text': 'Long Text',

  /**
   * Pill
   */
  'Focus on click': 'Focus on click',
  'Tag color': 'Tag color',

  /**
   * ForkGroup
   */
  'Create a reminder': 'Create a reminder',
  'Schedule a reminder': 'Schedule a reminder',
  'Recommended': 'Recommended',
  'Choose a date on your calendar.': 'Choose a date on your calendar.',
  'Duplicate a reminder': 'Duplicate a reminder',
  'Start with an existing reminder.': 'Start with an existing reminder.',

  /**
   * Stepper
   */
  'Setup steps': 'Setup steps',
  'General information': 'General information',
  'Review team preferences': 'Review team preferences',
  'Confirm the final details': 'Confirm the final details',

  /**
   * Suggest
   */
  'Create company': 'Create company',
  "Couldn't load the options.": "Couldn't load the options.",
  'With Inline Input': 'With Inline Input',
  'With Text Area': 'With Text Area',
  'Own Field': 'Own Field',
  'Autocomplete And Highlight': 'Autocomplete And Highlight',
  'Server Search': 'Server Search',
  'Create Option': 'Create Option',

  /**
   * DatePicker
   */
  'Choose a travel date': 'Choose a travel date',
  'Uses one focusable child that forwards its props and ref. By default, the trigger renders a button.':
    'Uses one focusable child that forwards its props and ref. By default, the trigger renders a button.',
  'Content of the field, typically `DatePicker.Icon` and `DatePicker.Value`.':
    'Content of the field, typically `DatePicker.Icon` and `DatePicker.Value`.',
  'Icon to show instead of the calendar icon.':
    'Icon to show instead of the calendar icon.',
  'Text to show instead of the formatted selection.':
    'Text to show instead of the formatted selection.',
  'Display format for the selected date and both endpoints of a range. Selection values stay in YYYY-MM-DD format.':
    'Display format for the selected date and both endpoints of a range. Selection values stay in YYYY-MM-DD format.',
  'Accessible name of the dialog. Required.':
    'Accessible name of the dialog. Required.',
  'Dialog content, typically `DatePicker.Calendar`.':
    'Dialog content, typically `DatePicker.Calendar`.',
  'Texts of the calendar: month names from January, short weekday names from Sunday and the names of the two month arrows. Required.':
    'Texts of the calendar: month names from January, short weekday names from Sunday and the names of the two month arrows. Required.',
  'First weekday, from 0 for Sunday to 6 for Saturday.':
    'First weekday, from 0 for Sunday to 6 for Saturday.',
  'Shows the month and year or just the month. The accessible name of the grid includes the year in both formats.':
    'Shows the month and year or just the month. The accessible name of the grid includes the year in both formats.',
  'Day to open on while nothing is selected, in YYYY-MM-DD format. Sets the visible month and the day that takes focus, without selecting it. A popup reads it on every opening.':
    'Day to open on while nothing is selected, in YYYY-MM-DD format. Sets the visible month and the day that takes focus, without selecting it. A popup reads it on every opening.',
  'Reports the month on screen in YYYY-MM format. Runs when the calendar mounts, for a popup on every opening, and whenever another month is shown.':
    'Reports the month on screen in YYYY-MM format. Runs when the calendar mounts, for a popup on every opening, and whenever another month is shown.',
  'Today': 'Today',
  'Date range': 'Date range',
  'Travel calendar': 'Travel calendar',
  'Reschedule meeting': 'Reschedule meeting',
  'Choose a meeting date': 'Choose a meeting date',
  'Date format': 'Date format',
  'Travel date': 'Travel date',

  /**
   * Modals
   */
  'Long Content': 'Long Content',
  'Image': 'Image',
  'Header Actions': 'Header Actions',
  'Nested Modal': 'Nested Modal',
  'Parts': 'Parts',
  'Dropdowns': 'Dropdowns',
  'Ready window': 'Ready window',
  'For a standard window: the content comes as props, the state is kept by your component.':
    'For a standard window: the content comes as props, the state is kept by your component.',
  'Opening with showModal': 'Opening with showModal',
  'For a window opened from an event handler or from code without React: it needs neither JSX nor a state.':
    'For a window opened from an event handler or from code without React: it needs neither JSX nor a state.',
  'Building from parts': 'Building from parts',
  'For a window with other contents or with a theme of your own on one of the parts.':
    'For a window with other contents or with a theme of your own on one of the parts.',
  'Open window': 'Open window',
  'Close': 'Close',
  'Cancel': 'Cancel',
  'Save': 'Save',
  'New task': 'New task',
  'Lead #24817': 'Lead #24817',
  'The assignee will get a notification.':
    'The assignee will get a notification.',
  'Task text': 'Task text',
  'Dropdowns in a window': 'Dropdowns in a window',
  'Theme of the window: its size, background, paddings, overlay and scrollbar.':
    'Theme of the window: its size, background, paddings, overlay and scrollbar.',
  'Escape or a click outside closes only what is on top.':
    'Escape or a click outside closes only what is on top.',
  'Import contacts': 'Import contacts',
  'Upload a file, match the columns and check the result.':
    'Upload a file, match the columns and check the result.',
  'Scheduling': 'Scheduling',
  'Clients choose a free time on the booking page, and the meeting appears in the calendar.':
    'Clients choose a free time on the booking page, and the meeting appears in the calendar.',
  'Delete the pipeline?': 'Delete the pipeline?',
  'All 24 leads will move to the archive.':
    'All 24 leads will move to the archive.',
  'The new menu is on': 'The new menu is on',
  'You can switch back to the classic menu at any time.':
    'You can switch back to the classic menu at any time.',
  'Got it': 'Got it',
  'Oops! Something went wrong': 'Oops! Something went wrong',
  'Successfully submitted': 'Successfully submitted',
  'The bot will start in a minute.': 'The bot will start in a minute.',
  'Go to Salesbot': 'Go to Salesbot',
  'Limit reached': 'Limit reached',
  'You are using 2 of 2 available connections.':
    'You are using 2 of 2 available connections.',
  'Go to billing': 'Go to billing',
  'Pro plan': 'Pro plan',

  /**
   * ColorPicker
   */
  'Accent color': 'Accent color',
  'Color code': 'Color code',

  /**
   * Tooltip
   */
  'Side of the trigger the tooltip opens on. The opposite one is used when there is no room.':
    'Side of the trigger the tooltip opens on. The opposite one is used when there is no room.',

  /**
   * DataList
   */
  'Printed on invoices and delivery notes. Check the floor and the postal code before you save the address.':
    'Printed on invoices and delivery notes. Check the floor and the postal code before you save the address.',
  'Avenida da Liberdade 110, second floor, 1250-096 Lisbon, Portugal':
    'Avenida da Liberdade 110, second floor, 1250-096 Lisbon, Portugal',

  /**
   * InlineTabs
   */
  'Access rights and integrations of the workspace.':
    'Access rights and integrations of the workspace.',
  'More tabs': 'More tabs',
  'Sections': 'Sections',
};
