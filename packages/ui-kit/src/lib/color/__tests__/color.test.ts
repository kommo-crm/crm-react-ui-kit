import { isDarkColor, parseColor } from '..';

describe('parseColor', () => {
  it.each([
    ['#CE3942', [206, 57, 66, 1]],
    ['#c34', [204, 51, 68, 1]],
    ['#CE394280', [206, 57, 66, 128 / 255]],
    ['#0008', [0, 0, 0, 136 / 255]],
    ['rgb(206, 57, 66)', [206, 57, 66, 1]],
    ['rgba(0, 0, 0, 0.5)', [0, 0, 0, 0.5]],
    ['rgb(15 34 49 / 50%)', [15, 34, 49, 0.5]],
    ['color(srgb 1 0.5 0)', [255, 127.5, 0, 1]],
    ['color(srgb 0 0 0 / 0.2)', [0, 0, 0, 0.2]],
    ['  #FFF  ', [255, 255, 255, 1]],
    ['rgba(0, 0, 0, 2)', [0, 0, 0, 1]],
    ['rgba(0 0 0 / 200%)', [0, 0, 0, 1]],
    ['rgb(0, 0, 5000)', [0, 0, 255, 1]],
    ['color(srgb 1.2 0 0)', [255, 0, 0, 1]],
  ])('should read %s', (value, expected) => {
    expect(parseColor(value)).toEqual(expected);
  });

  it.each([
    ['a hex without #', 'CE3942'],
    ['a hex of five digits', '#CE394'],
    ['a variable', 'var(--status)'],
    ['a name', 'navy'],
    ['hsl()', 'hsl(210 60% 20%)'],
    ['percentages of rgb()', 'rgb(10%, 20%, 30%)'],
    ['one number in rgb()', 'rgb(255)'],
    ['two numbers in rgb()', 'rgb(10 20)'],
    ['a slash after commas', 'rgb(0, 0, 0 / 1)'],
    ['a comma after spaces', 'rgb(0 0 0, 1)'],
    ['commas and spaces', 'rgb(10, 20 30)'],
    ['an empty string', ''],
  ])('should return null for %s', (_, value) => {
    expect(parseColor(value)).toBeNull();
  });
});

describe('isDarkColor', () => {
  it.each([
    ['#CE3942', true],
    ['#0F2231', true],
    ['#FF7779', false],
    ['#FFCE5A', false],
    ['#FFFFFF', false],
  ])('should check %s', (hex, expected) => {
    expect(isDarkColor(parseColor(hex)!)).toBe(expected);
  });

  it('should take the limit of the CRM, 0.5', () => {
    expect(isDarkColor(parseColor('#808080')!)).toBe(false);
    expect(isDarkColor(parseColor('#7F7F7F')!)).toBe(true);
  });
});
