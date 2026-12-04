import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, animate, useMotionValue, useReducedMotion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';
import { useTranslation } from '../../hooks/translation';
import { THEME_COLORS } from '../../theme';
import { project, releaseVelocity } from '../../lib/gesture';

const { surface } = THEME_COLORS;
const SHEET_SPRING = { type: 'spring', bounce: 0, duration: 0.4 };

/** Bu sheet'ten sonra body'ye eklenmiş başka bir overlay (lightbox, PDF modal) var mı? */
function hasOverlayAbove(node) {
  let el = node?.nextElementSibling;
  while (el) {
    if (el.tagName !== 'SCRIPT') return true;
    el = el.nextElementSibling;
  }
  return false;
}

/**
 * Dar ekranlarda (lg altı) master/detail sayfalarının detay panelini
 * tam ekran bir katman olarak gösterir.
 * - Geri butonu, Escape ve tarayıcının/Android'in geri tuşu ile kapanır.
 * - Açılınca odağı geri butonuna taşır, kapanınca tetikleyen elemana döndürür.
 * - Çentikli cihazlar için safe-area boşluklarına uyar.
 * - Sağdan gelir; sol kenardan parmakla sağa sürüklenerek kapatılabilir.
 */
export default function MobileSheet({ open, onClose, title, children }) {
  const { t } = useTranslation();
  const rootRef = useRef(null);
  const backRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const x = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  const drag = useRef(null);

  // Sol kenardan sürükleme: parmakla 1:1 hareket, bırakınca hız ile varış noktası tahmin edilir
  const onEdgeDown = (e) => {
    if (reduceMotion) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    x.stop();
    drag.current = { offset: e.clientX - x.get(), history: [{ x: e.clientX, t: e.timeStamp }] };
  };
  const onEdgeMove = (e) => {
    const d = drag.current;
    if (!d) return;
    x.set(Math.max(0, e.clientX - d.offset));
    d.history.push({ x: e.clientX, t: e.timeStamp });
    if (d.history.length > 6) d.history.shift();
  };
  const onEdgeUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const velocity = releaseVelocity(d.history);
    const width = rootRef.current?.offsetWidth || window.innerWidth;
    if (x.get() + project(velocity) > width / 2) {
      // Parmağın hızı devralınır; panel atıldığı yöne gidip kapanır
      animate(x, width, { ...SHEET_SPRING, duration: 0.35, velocity, onComplete: () => onCloseRef.current() });
    } else {
      animate(x, 0, { ...SHEET_SPRING, velocity });
    }
  };
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    backRef.current?.focus({ preventScroll: true });

    // Tarayıcı geri tuşu sheet'i kapatsın, sayfadan çıkmasın.
    window.history.pushState({ ...window.history.state, mobileSheet: true }, '');
    let poppedByUser = false;
    const onPop = () => {
      poppedByUser = true;
      onCloseRef.current();
    };
    const onKey = (e) => {
      if (e.key === 'Escape' && !hasOverlayAbove(rootRef.current)) onCloseRef.current();
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey);
      if (!poppedByUser && window.history.state?.mobileSheet) window.history.back();
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus({ preventScroll: true });
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={rootRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="translucent"
          // Aynı yoldan girer ve çıkar: sağdan gelir, sağa gider
          initial={reduceMotion ? { opacity: 0 } : { x: '100%' }}
          animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
          transition={SHEET_SPRING}
          style={{
            x,
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            background: 'rgba(8, 8, 10, 0.97)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
          }}
        >
          {/* Kenardan geri kaydırma alanı */}
          <div
            aria-hidden="true"
            onPointerDown={onEdgeDown}
            onPointerMove={onEdgeMove}
            onPointerUp={onEdgeUp}
            onPointerCancel={onEdgeUp}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '1.25rem', zIndex: 2, touchAction: 'none' }}
          />
          {/* Header */}
          <div
            style={{
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              paddingTop: 'calc(0.75rem + env(safe-area-inset-top))',
              paddingBottom: '0.75rem',
              paddingLeft: 'max(1rem, env(safe-area-inset-left))',
              paddingRight: 'max(1rem, env(safe-area-inset-right))',
              borderBottom: `1px solid ${surface.white08}`,
              background: surface.nav,
            }}
          >
            <button
              ref={backRef}
              type="button"
              onClick={onClose}
              className="btn btn--secondary btn--sm"
              style={{ minHeight: '2.75rem', flexShrink: 0 }}
            >
              <FiArrowLeft size={16} aria-hidden="true" />
              <span>{t('common.back')}</span>
            </button>
            <p
              style={{
                flex: 1,
                minWidth: 0,
                fontSize: '0.9rem',
                fontWeight: 700,
                color: '#e2e8f0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {title}
            </p>
          </div>

          {/* Body */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              WebkitOverflowScrolling: 'touch',
              paddingTop: '1rem',
              paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))',
              paddingLeft: 'max(1rem, env(safe-area-inset-left))',
              paddingRight: 'max(1rem, env(safe-area-inset-right))',
            }}
          >
            <div style={{ width: '100%', maxWidth: '48rem', margin: '0 auto' }}>
              {children}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
