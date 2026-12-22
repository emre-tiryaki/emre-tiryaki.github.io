import { useEffect, useRef } from 'react';

// Open layers, topmost last. Each one owns a history entry tagged with its depth.
const layers = [];
const depthOf = (state) => state?.modalLayer || 0;

// Back lands on an entry of some depth: close every layer above it, so only the topmost goes.
window.addEventListener('popstate', (e) => {
  while (layers.length > depthOf(e.state)) layers.pop().close();
});

// After layers close by their own button/Escape, drop their history entries in one step.
// Deferred so StrictMode's unmount/remount (and a layer replaced in the same render) keeps its entry.
let syncTimer = 0;
function dropClosedEntries() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    const extra = depthOf(window.history.state) - layers.length;
    if (extra > 0) window.history.go(-extra);
  });
}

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
    const layer = { close: () => onCloseRef.current() };
    layers.push(layer);
    if (depthOf(window.history.state) !== layers.length) {
      window.history.pushState({ ...window.history.state, modalLayer: layers.length }, '');
    }

    return () => {
      const i = layers.indexOf(layer);
      if (i !== -1) layers.splice(i, 1);
      dropClosedEntries();
    };
  }, [open]);
}
