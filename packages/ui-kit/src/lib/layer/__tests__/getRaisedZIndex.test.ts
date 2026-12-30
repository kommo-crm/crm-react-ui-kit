import { getRaisedZIndex } from '..';

/**
 * The trigger lies in a window with `z-index` and in a header inside of it.
 */
const renderPage = ({
  windowZIndex = '',
  popupZIndex = '1000',
  popupPlace = 'after',
}: {
  windowZIndex?: string;
  popupZIndex?: string;
  popupPlace?: 'after' | 'before' | 'inside';
}) => {
  document.body.innerHTML = `
    <div id="before"></div>
    <div style="position: fixed; z-index: ${windowZIndex}">
      <header style="position: relative; z-index: 900">
        <button>Trigger</button>
      </header>
      <div id="inside"></div>
    </div>
    <div id="after"></div>
  `;

  const popup = document.createElement('div');

  popup.style.position = 'absolute';
  popup.style.zIndex = popupZIndex;
  document.getElementById(popupPlace)!.append(popup);

  return getRaisedZIndex(document.querySelector('button')!, popup);
};

describe('getRaisedZIndex', () => {
  it('returns the layer of the outermost ancestor of the trigger', () => {
    expect(renderPage({ windowZIndex: '5000' })).toBe(5000);
  });

  it('returns the layer above when the popup goes earlier in the document', () => {
    expect(renderPage({ windowZIndex: '5000', popupPlace: 'before' })).toBe(
      5001
    );
    expect(renderPage({ windowZIndex: '1000', popupPlace: 'before' })).toBe(
      1001
    );
  });

  it.each([
    ['higher', '6000'],
    ['the same', '5000'],
  ])('returns nothing when the layer of the popup is %s', (_, popupZIndex) => {
    expect(renderPage({ windowZIndex: '5000', popupZIndex })).toBeUndefined();
  });

  it('ignores the window when the popup lies in it too', () => {
    expect(
      renderPage({ windowZIndex: '5000', popupPlace: 'inside' })
    ).toBeUndefined();
    expect(
      renderPage({
        windowZIndex: '5000',
        popupPlace: 'inside',
        popupZIndex: '30',
      })
    ).toBe(900);
  });

  it('ignores `z-index` of an element that is not positioned', () => {
    document.body.innerHTML = `
      <div style="position: static; z-index: 5000"><button>Trigger</button></div>
      <div id="popup" style="position: absolute; z-index: 1000"></div>
    `;

    expect(
      getRaisedZIndex(
        document.querySelector('button')!,
        document.getElementById('popup')!
      )
    ).toBeUndefined();
  });
});
