import { getScale } from '../components/List/utils';

const createElement = (width: number, offsetWidth: number) => {
  const element = document.createElement('div');

  element.getBoundingClientRect = () => ({ width }) as DOMRect;
  Object.defineProperty(element, 'offsetWidth', { value: offsetWidth });

  return element;
};

describe('getScale', () => {
  it.each([
    ['a scaled element', 160, 320, 0.5],
    ['a rounded width', 320.4, 320, 1],
    ['a scale that starts from zero', 0, 320, 0],
    ['an element without a size', 0, 0, 1],
  ])('should give the scale of %s', (_, width, offsetWidth, scale) => {
    expect(getScale(createElement(width, offsetWidth))).toBe(scale);
  });
});
