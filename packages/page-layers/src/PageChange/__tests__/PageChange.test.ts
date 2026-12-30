import type * as PageChangeModule from '../PageChange';

const loadCopy = () => {
  let copy: typeof PageChangeModule | undefined;

  jest.isolateModules(() => {
    copy = jest.requireActual<typeof PageChangeModule>('../PageChange');
  });

  return copy as typeof PageChangeModule;
};

/**
 * Two builds of the package on one page: a widget has one, the application has
 * another.
 */
const widget = loadCopy();
const app = loadCopy();

describe('PageChange', () => {
  it('should load separate copies of the module', () => {
    expect(widget.emitPageChange).not.toBe(app.emitPageChange);
  });

  it('should tell every copy of the package about every change of the page', () => {
    const onAppPageChange = jest.fn();
    const onWidgetPageChange = jest.fn();

    const unsubscribeApp = app.subscribeToPageChange(onAppPageChange);
    const unsubscribeWidget = widget.subscribeToPageChange(onWidgetPageChange);

    expect(onWidgetPageChange).not.toHaveBeenCalled();

    app.emitPageChange();
    app.emitPageChange();

    expect(onAppPageChange).toHaveBeenCalledTimes(2);
    expect(onWidgetPageChange).toHaveBeenCalledTimes(2);

    unsubscribeApp();
    unsubscribeWidget();
  });

  it('should stop only the subscription that is cancelled', () => {
    const onPageChange = jest.fn();

    const unsubscribeFirst = app.subscribeToPageChange(onPageChange);
    const unsubscribeSecond = app.subscribeToPageChange(onPageChange);

    unsubscribeFirst();
    app.emitPageChange();

    expect(onPageChange).toHaveBeenCalledTimes(1);

    unsubscribeSecond();
    app.emitPageChange();

    expect(onPageChange).toHaveBeenCalledTimes(1);
  });
});
