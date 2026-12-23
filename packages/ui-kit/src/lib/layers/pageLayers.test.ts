import { getPageLayers } from './pageLayers';

it('keeps the recipient of a pointer press across an empty stack', () => {
  const doc = document.implementation.createHTMLDocument();
  const registry = getPageLayers(doc);
  const trigger = doc.createElement('button');
  const surface = doc.createElement('div');
  const outside = doc.createElement('button');
  const requestClose = jest.fn();

  doc.body.append(trigger, surface, outside);

  const remove = registry.register({ trigger, surface, requestClose });

  const press = () => {
    const event = new MouseEvent('pointerdown', { bubbles: true, button: 0 });

    Object.defineProperty(event, 'isPrimary', { value: true });
    outside.dispatchEvent(event);
  };

  const click = () =>
    outside.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 })
    );

  press();
  remove();

  const removeNext = registry.register({ trigger, surface, requestClose });

  click();
  expect(requestClose).not.toHaveBeenCalled();

  press();
  click();
  expect(requestClose.mock.calls).toEqual([['outside']]);
  removeNext();
});
