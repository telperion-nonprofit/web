/** Matches `duration-300` on the backdrop and the panel. */
const FADE_MS = 300;

/**
 * Opens and closes a native `<dialog>` with a fade. The browser itself keeps
 * the focus inside, gives it back at the end and blocks the page behind.
 *
 * What fades follows `data-open` on the dialog (`group-data-open:opacity-100`).
 * A button or a free area with `data-close` closes it. A close button above a
 * long content needs `autofocus`, or the scrolling area takes the focus.
 */
export function setupDialog(dialog: HTMLDialogElement) {
  let closing: ReturnType<typeof setTimeout> | undefined;

  const open = () => {
    clearTimeout(closing);
    if (!dialog.open) dialog.showModal();
    // The fade needs a computed style of the closed state to start from.
    void dialog.offsetWidth;
    dialog.dataset.open = "";
  };

  const close = () => {
    delete dialog.dataset.open;
    clearTimeout(closing);
    closing = setTimeout(() => dialog.close(), FADE_MS);
  };

  dialog.addEventListener("click", ({ target }) => {
    const element = target as Element;
    if (element.matches("[data-close], button[data-close] *")) close();
  });
  // Escape. The browser may also close the dialog at once, without asking.
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => delete dialog.dataset.open);

  return { open, close };
}
