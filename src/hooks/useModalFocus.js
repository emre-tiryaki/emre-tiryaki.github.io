import { useEffect, useRef } from 'react';

// Open modals; Escape/Tab only affect the topmost one (nested modals)
const openModals = [];
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

/**
 * WAI-ARIA dialog focus handling for an open modal panel: moves focus inside, keeps Tab inside,
 * closes on Escape and returns focus to the opener on close. Pass `open` when the caller stays
 * mounted while closed.
 */
export function useModalFocus(panelRef, onClose, open = true) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Runs once per open: re-running on a new onClose would move focus out of the field being typed in
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const panel = panelRef.current;
    openModals.push(panel);
    const preferred = panel?.querySelector('[data-autofocus]');
    if (preferred) preferred.focus();
    // No scroll: the mobile sheet is still off-screen when it opens
    else panel?.querySelector(FOCUSABLE)?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (openModals[openModals.length - 1] !== panel) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      // Focus can leave the panel (e.g. tabbing out of an iframe's PDF viewer lands on <body>)
      if (!panel.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      openModals.splice(openModals.indexOf(panel), 1);
      opener?.focus?.({ preventScroll: true });
    };
  }, [panelRef, open]);
}
