/**
 * Flag per document, the last input there came from a pointer, not the keyboard.
 */
const pointerInput = new WeakMap<Document, boolean>();

/**
 * Starts following the input of a document once, as `:focus-visible` does.
 * Listeners stay for the lifetime of the page: a click that mounts a picker
 * comes before any of its effects.
 */
export const trackInput = (doc: Document) => {
  if (pointerInput.has(doc)) {
    return;
  }

  pointerInput.set(doc, false);
  doc.addEventListener('pointerdown', () => pointerInput.set(doc, true), {
    capture: true,
    passive: true,
  });
  doc.addEventListener('keydown', () => pointerInput.set(doc, false), {
    capture: true,
    passive: true,
  });
};

/**
 * Returns true when the last input of the document came from a pointer.
 */
export const isPointerInput = (doc: Document) => Boolean(pointerInput.get(doc));

/**
 * Checks that a node is an editable field: a click on it keeps the focus there.
 */
export const isEditable = (node: Element | null | undefined) =>
  Boolean(node?.matches(':read-write'));

if (typeof document !== 'undefined') {
  trackInput(document);
}
