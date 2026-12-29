/**
 * Creates a pair of functions that notify all copies of the package about
 * a change through an event on `document`.
 */
export const createUpdateEvent = (eventName: string) => {
  const emit = () => {
    document.dispatchEvent(new CustomEvent(eventName));
  };

  const subscribe = (listener: () => void) => {
    /**
     * A wrapper makes every subscription independent, even when the same
     * function subscribes twice.
     */
    const handleUpdate = () => {
      listener();
    };

    document.addEventListener(eventName, handleUpdate);

    return () => {
      document.removeEventListener(eventName, handleUpdate);
    };
  };

  return { emit, subscribe };
};
