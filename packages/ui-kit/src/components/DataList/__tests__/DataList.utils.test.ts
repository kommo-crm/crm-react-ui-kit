import { getTag, toCssSize, withTermWidth } from '../DataList.utils';

const termWidthVar = '--crm-ui-kit-data-list-term-width';

describe('DataList.utils', () => {
  describe('toCssSize', () => {
    it('should return undefined for an undefined size', () => {
      expect(toCssSize(undefined)).toBeUndefined();
    });

    it('should add px to a number, including zero', () => {
      expect(toCssSize(200)).toBe('200px');
      expect(toCssSize(0)).toBe('0px');
    });

    it('should add px to a numeric string', () => {
      expect(toCssSize('200')).toBe('200px');
      expect(toCssSize('12.5')).toBe('12.5px');
      expect(toCssSize(' 200 ')).toBe('200px');
    });

    it('should keep a string with a unit as is', () => {
      expect(toCssSize('30%')).toBe('30%');
      expect(toCssSize('10rem')).toBe('10rem');
      expect(toCssSize('calc(50% - 10px)')).toBe('calc(50% - 10px)');
    });
  });

  describe('withTermWidth', () => {
    it('should return the style as is if the width is not passed', () => {
      const style = { color: 'red' };

      expect(withTermWidth(style)).toBe(style);
      expect(withTermWidth(undefined)).toBeUndefined();
    });

    it('should add the width variable to the style', () => {
      expect(withTermWidth({ color: 'red' }, 160)).toEqual({
        [termWidthVar]: '160px',
        color: 'red',
      });
    });

    it('should create the style if it is not passed', () => {
      expect(withTermWidth(undefined, '30%')).toEqual({
        [termWidthVar]: '30%',
      });
    });

    it('should let the passed style override the variable', () => {
      const style = { [termWidthVar]: '50%' } as React.CSSProperties;

      expect(withTermWidth(style, 160)).toEqual({ [termWidthVar]: '50%' });
    });

    it('should not mutate the passed style', () => {
      const style = { color: 'red' };

      withTermWidth(style, 160);

      expect(style).toEqual({ color: 'red' });
    });
  });

  describe('getTag', () => {
    it('should return the list tag for dl', () => {
      expect(getTag('dl', 'dt')).toBe('dt');
      expect(getTag('dl', 'dd')).toBe('dd');
    });

    it('should return div for div', () => {
      expect(getTag('div', 'dt')).toBe('div');
      expect(getTag('div', 'dd')).toBe('div');
    });
  });
});
