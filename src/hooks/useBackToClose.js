import { useEffect, useRef } from 'react';

// Open layers, topmost last. Each one owns a history entry tagged with its depth.
const layers = [];

// Back lands on an entry of some depth: close every layer above it, so only the topmost goes.
// A layer closed by its own button pops its entry itself; by then it has left the stack and nothing else closes.
window.addEventListener('popstate', () => {
  const depth = window.history.state?.modalLayer || 0;
  while (layers.length > depth) {
    const layer = layers.pop();
    layer.popped = true;
    layer.close();
  }
});

/**
 * The browser/Android Back button closes this layer (sheet, lightbox, PDF viewer) instead of
 * leaving the page. Pass `open` when the caller stays mounted while closed.
 */
export function useBackToClose(onClose, open = true) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const layer = { popped: false, close: () => onCloseRef.current() };
    layers.push(layer);
    window.history.pushState({ ...window.history.state, modalLayer: layers.length }, '');

    return () => {
      const i = layers.indexOf(layer);
      if (i !== -1) layers.splice(i, 1);
      if (!layer.popped && window.history.state?.modalLayer) window.history.back();
    };
  }, [open]);
}
