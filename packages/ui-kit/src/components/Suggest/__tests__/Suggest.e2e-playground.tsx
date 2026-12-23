import React, { useEffect, useRef, useState } from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { InlineInputPrimaryTheme } from '@ui-kit/components/InlineInput';
import { InputLightTheme } from '@ui-kit/components/Input';
import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';
import SettingsIcon from '@ui-kit/icons/settings.svg';

import { Suggest, type SuggestItem, SuggestPrimaryTheme } from '..';

import {
  ANSWER_EVENT,
  LIST_TEST_ID,
  LONG_TEXTS,
  NEXT_TEST_ID,
  type SuggestTestProps,
  VALUE_TEST_ID,
} from './Suggest.e2e-constants';

const COMPANIES = [
  'Northwind Traders',
  'Blue Harbor',
  'Nova Logistics',
  'Harbor & Sons',
  'Acme Inc',
  'Green Valley Farms',
  'Contoso',
  'Sunrise Bakery',
  'Silver Line',
  'Fabrikam',
];

const GROUPS = [
  { title: 'Leads', options: ['Date', 'Stage', 'Source', 'Budget'] },
  { title: 'Contact', options: ['Contact name', 'Phone', 'Email'] },
  { title: 'Company', options: ['Company name', 'Website', 'Address'] },
];

const createGroups = (count: number) =>
  Array.from({ length: count }, (_, group) => ({
    title: `Group ${group + 1}`,
    options: Array.from(
      { length: count <= 2 ? 12 : 4 },
      (__, option) => `Option ${group + 1}.${option + 1}`
    ),
  }));

const LONG_TITLE = 'Propriedades da empresa vinculada ao cliente potencial';

const createItem = (option: string): SuggestItem => ({ value: option, option });

const createElementItem = (title: string): SuggestItem => ({
  value: title,
  title,
  option: (
    <span style={{ font: 'inherit' }}>
      <b>{title.slice(0, 1)}</b> · {title}
    </span>
  ),
});

const renderItems = (items: SuggestItem[]) =>
  items.map((item) => <Suggest.Item key={item.value} item={item} />);

const SuggestExample = (props: SuggestTestProps) => {
  const {
    field = 'input',
    value,
    groupsCount = 0,
    hasGroups = groupsCount > 0,
    stickyTitles,
    titleColor,
    hasLongText = false,
    hasElements = false,
    state,
    isAutocompleteEnabled,
    isHighlightEnabled,
    isDisabled,
    isInvalid,
    minQueryLength,
    hasEmpty = true,
    canCreate = false,
    hasIcon = false,
    width = 300,
    offsetTop = 0,
  } = props;

  const [selected, setSelected] = useState<SuggestItem | null>(
    value === undefined ? null : createItem(value)
  );

  const [text, setText] = useState(value ?? '');

  const handleChange = (item: SuggestItem | null) => setSelected(item);

  const handleTextChange = (next: string) => setText(next);

  const fieldProps = {
    'aria-label': 'Company',
    'placeholder': 'Company',
    'after': hasIcon ? (
      <SettingsIcon width={20} height={20} color="var(--playwright-text)" />
    ) : undefined,
    isDisabled,
    isInvalid,
    'invalidDescription': isInvalid ? 'Select a company' : undefined,
  };

  const texts = hasLongText ? LONG_TEXTS : COMPANIES;
  const groups = groupsCount ? createGroups(groupsCount) : GROUPS;

  return (
    <div
      style={{
        width,
        height: offsetTop ? undefined : 350,
        margin: '0 24px',
        paddingTop: offsetTop,
      }}
    >
      <Suggest
        theme={SuggestPrimaryTheme}
        value={selected}
        onChange={handleChange}
        inputValue={text}
        onInputValueChange={handleTextChange}
        minQueryLength={minQueryLength}
        isLoading={state === 'loading'}
        isAutocompleteEnabled={isAutocompleteEnabled}
        isHighlightEnabled={isHighlightEnabled}
      >
        {field === 'input' ? (
          <Suggest.Input theme={InputLightTheme} {...fieldProps} />
        ) : (
          <Suggest.InlineInput
            theme={InlineInputPrimaryTheme}
            {...fieldProps}
          />
        )}
        <Suggest.List data-testid={LIST_TEST_ID} stickyTitles={stickyTitles}>
          {hasGroups
            ? groups.map(({ title, options }, index) => (
                <Suggest.Group
                  key={title}
                  title={hasLongText && index === 0 ? LONG_TITLE : title}
                  backgroundColor={index === 0 ? titleColor : undefined}
                >
                  {renderItems(options.map(createItem))}
                </Suggest.Group>
              ))
            : renderItems(
                texts.map(hasElements ? createElementItem : createItem)
              )}
          {canCreate && (
            <Suggest.Item
              item={{
                value: 'create',
                option: `Create company ${text}`,
                title: text,
              }}
            />
          )}
          {state === 'error' && (
            <Suggest.Error>
              Couldn&apos;t load data.{' '}
              <Link theme={LinkPrimaryTheme} href="#retry">
                Try again
              </Link>
            </Suggest.Error>
          )}
          {hasEmpty && <Suggest.Empty>Nothing found</Suggest.Empty>}
        </Suggest.List>
      </Suggest>
    </div>
  );
};

export const SuggestPlaygroundItem = (
  props: ComponentPlaygroundProps<SuggestTestProps>
) => (
  <ComponentPlayground {...props}>
    {(itemProps) => <SuggestExample {...itemProps} />}
  </ComponentPlayground>
);

/**
 * Field that is disabled from a selection until `ANSWER_EVENT` and gets the
 * focus back then.
 */
export const SuggestDisabledOnRequest = () => {
  const [isDisabled, setIsDisabled] = useState(false);
  const [changes, setChanges] = useState<string[]>([]);
  const fieldRef = useRef<HTMLInputElement>(null);
  const wasDisabledRef = useRef(false);

  useEffect(() => {
    if (wasDisabledRef.current && !isDisabled) {
      fieldRef.current?.focus();
    }

    wasDisabledRef.current = isDisabled;
  }, [isDisabled]);

  const handleChange = (item: SuggestItem | null) => {
    setChanges((current) => [...current, String(item?.value ?? null)]);
    setIsDisabled(true);
    window.addEventListener(ANSWER_EVENT, () => setIsDisabled(false), {
      once: true,
    });
  };

  return (
    <div style={{ width: 300, height: 350, margin: 24 }}>
      <Suggest theme={SuggestPrimaryTheme} onChange={handleChange}>
        <Suggest.Input
          ref={fieldRef}
          theme={InputLightTheme}
          aria-label="Company"
          isDisabled={isDisabled}
        />
        <Suggest.List data-testid={LIST_TEST_ID}>
          {renderItems(COMPANIES.map(createItem))}
        </Suggest.List>
      </Suggest>
      <output data-testid={VALUE_TEST_ID}>{changes.join()}</output>
    </div>
  );
};

/**
 * Shows how the browser itself leaves the last field of a page.
 */
export const PlainFields = () => (
  <div style={{ margin: 24 }}>
    <input aria-label="Previous" />
    <input aria-label="Last" />
  </div>
);

/**
 * Row with an error, whose button shows the options, and controls around
 * the field to go through with Tab. From the last control of the page Tab can
 * go on from the first one, so the field is never the first.
 */
export const SuggestRetry = ({ hasNext = false }: { hasNext?: boolean }) => {
  const [isFailed, setIsFailed] = useState(true);

  return (
    <div style={{ width: 300, height: 350, margin: 24 }}>
      <input aria-label="Previous" />
      <Suggest theme={SuggestPrimaryTheme}>
        <Suggest.Input theme={InputLightTheme} aria-label="Company" />
        <Suggest.List data-testid={LIST_TEST_ID}>
          {isFailed ? (
            <Suggest.Error>
              Couldn&apos;t load data.{' '}
              <button type="button" onClick={() => setIsFailed(false)}>
                Try again
              </button>
            </Suggest.Error>
          ) : (
            renderItems(COMPANIES.map(createItem))
          )}
        </Suggest.List>
      </Suggest>
      {hasNext && <input data-testid={NEXT_TEST_ID} aria-label="Next" />}
    </div>
  );
};
