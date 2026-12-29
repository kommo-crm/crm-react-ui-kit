import React, { useEffect, useRef, useState } from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { InlineInputPrimaryTheme } from '@ui-kit/components/InlineInput';
import { Input, InputLightTheme } from '@ui-kit/components/Input';
import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';
import { TextareaLightTheme } from '@ui-kit/components/TextArea';
import SettingsIcon from '@ui-kit/icons/settings.svg';

import {
  Suggest,
  SuggestEmptyTheme,
  SuggestErrorTheme,
  SuggestFieldTheme,
  SuggestGroupTitleTheme,
  type SuggestItem,
  SuggestItemTheme,
  SuggestListTheme,
  SuggestLoadingMoreTheme,
} from '..';

import {
  ANSWER_EVENT,
  LIST_TEST_ID,
  LONG_TEXTS,
  NEXT_TEST_ID,
  PORTION_DELAY,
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
  items.map((item) => (
    <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
  ));

/**
 * Styles of a field that the kit knows nothing about.
 */
const OWN_FIELD_STYLE = {
  boxSizing: 'border-box',
  width: 250,
  padding: '9px 14px 5px 23px',
  border: '3px solid var(--playwright-text)',
  font: '700 17px/24px PT Sans',
  letterSpacing: 1,
} as const;

const PORTION = 20;

const LAST_COUNT = 60;

const renderField = (props: SuggestTestProps) => {
  const { field = 'input', isDisabled, isInvalid, isErrorAtRight } = props;

  const nativeProps = { 'aria-label': 'Company', 'placeholder': 'Company' };
  const fieldProps = {
    ...nativeProps,
    isDisabled,
    isInvalid,
    invalidDescription: isInvalid ? 'Select a company' : undefined,
    isPlaceholderVisibleOnFocus: props.isPlaceholderHidden ? false : undefined,
  };
  const after = props.hasIcon ? (
    <SettingsIcon width={20} height={20} color="var(--playwright-text)" />
  ) : undefined;

  switch (field) {
    case 'inline':
      return (
        <Suggest.InlineInput
          theme={InlineInputPrimaryTheme}
          {...fieldProps}
          after={after}
        />
      );

    case 'area':
      return (
        <Suggest.TextArea
          theme={TextareaLightTheme}
          {...fieldProps}
          isAutosized={props.isAutosized}
          maxHeight={props.maxHeight}
        />
      );

    case 'own':
    case 'own centered':
      return (
        <input
          {...nativeProps}
          style={{
            ...OWN_FIELD_STYLE,
            textAlign: field === 'own' ? undefined : 'center',
          }}
        />
      );

    case 'plain input':
      return <Input theme={InputLightTheme} {...fieldProps} after={after} />;

    default:
      return (
        <Suggest.Input
          theme={InputLightTheme}
          {...fieldProps}
          after={after}
          invalidDescriptionPlacement={isErrorAtRight ? 'right' : undefined}
        />
      );
  }
};

const SuggestExample = (props: SuggestTestProps) => {
  const {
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
    untitledGroups = [],
    hasPortions = false,
    isLoadingMore = false,
    isDefaultOpen,
    hasButton = false,
    minQueryLength,
    hasEmpty = true,
    canCreate = false,
    width = 300,
    offsetTop = 0,
  } = props;

  const [selected, setSelected] = useState<SuggestItem | null>(
    value === undefined ? null : createItem(value)
  );

  const [text, setText] = useState(props.text ?? value ?? '');

  const [count, setCount] = useState(PORTION);
  const [isPortionLoading, setIsPortionLoading] = useState(false);

  const handleLoadMore = () => {
    if (hasPortions && count < LAST_COUNT) {
      setIsPortionLoading(true);
      setTimeout(() => {
        setCount(count + PORTION);
        setIsPortionLoading(false);
      }, PORTION_DELAY);
    }
  };

  const handleChange = (item: SuggestItem | null) => setSelected(item);

  const handleTextChange = (next: string) => setText(next);

  const companies = hasPortions
    ? Array.from({ length: count }, (_, index) => `Option ${index + 1}`)
    : COMPANIES;
  const texts = hasLongText ? LONG_TEXTS : companies;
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
        value={selected}
        onChange={handleChange}
        isLoading={state === 'loading'}
        isDefaultOpen={isDefaultOpen}
      >
        <div style={{ display: hasButton ? 'flex' : 'block' }}>
          <Suggest.Field
            theme={SuggestFieldTheme}
            value={text}
            onChange={handleTextChange}
            minQueryLength={minQueryLength}
            isAutocompleteEnabled={isAutocompleteEnabled}
          >
            {renderField(props)}
          </Suggest.Field>
          {hasButton && <button type="button">Add</button>}
        </div>
        <Suggest.List
          theme={SuggestListTheme}
          data-testid={LIST_TEST_ID}
          stickyTitles={stickyTitles}
          isHighlightEnabled={isHighlightEnabled}
          onLoadMore={handleLoadMore}
        >
          {hasGroups
            ? groups.map(({ title, options }, index) => (
                <Suggest.Group
                  key={title}
                  aria-label={
                    untitledGroups.includes(index) ? title : undefined
                  }
                >
                  {!untitledGroups.includes(index) && (
                    <Suggest.GroupTitle
                      theme={SuggestGroupTitleTheme}
                      backgroundColor={index === 0 ? titleColor : undefined}
                    >
                      {hasLongText && index === 0 ? LONG_TITLE : title}
                    </Suggest.GroupTitle>
                  )}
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
              theme={SuggestItemTheme}
            />
          )}
          {(isLoadingMore || isPortionLoading) && (
            <Suggest.LoadingMore theme={SuggestLoadingMoreTheme}>
              {hasLongText ? LONG_TEXTS[1] : undefined}
            </Suggest.LoadingMore>
          )}
          {state === 'error' && (
            <Suggest.Error theme={SuggestErrorTheme}>
              Couldn&apos;t load data.{' '}
              <Link theme={LinkPrimaryTheme} href="#retry">
                Try again
              </Link>
            </Suggest.Error>
          )}
          {hasEmpty && (
            <Suggest.Empty theme={SuggestEmptyTheme}>
              Nothing found
            </Suggest.Empty>
          )}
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
      <Suggest onChange={handleChange}>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.Input
            ref={fieldRef}
            theme={InputLightTheme}
            aria-label="Company"
            isDisabled={isDisabled}
          />
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme} data-testid={LIST_TEST_ID}>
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
      <Suggest>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.Input theme={InputLightTheme} aria-label="Company" />
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme} data-testid={LIST_TEST_ID}>
          {isFailed ? (
            <Suggest.Error theme={SuggestErrorTheme}>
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
