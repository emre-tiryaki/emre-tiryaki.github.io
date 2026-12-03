import { useEffect, useRef, useCallback } from 'react';

/**
 * useScrollMask
 * Dynamically applies gradient edge masks (fade) directly to the DOM element
 * only when the container is scrolled away from its boundaries.
 *
 * @param {'vertical' | 'horizontal'} direction
 * @param {number} fadeSize Fade area in px (default 24)
 */
export function useScrollMask(direction = 'vertical', fadeSize = 24) {
  const ref = useRef(null);

  const updateMask = useCallback((el) => {
    if (!el) return;

    const horizontal = direction === 'horizontal';
    const scroll = horizontal ? el.scrollLeft : el.scrollTop;
    const total = horizontal ? el.scrollWidth : el.scrollHeight;
    const client = horizontal ? el.clientWidth : el.clientHeight;

    if (total <= client + 1) {
      el.style.maskImage = 'none';
      el.style.webkitMaskImage = 'none';
      return;
    }

    const isAtStart = scroll <= 2;
    const isAtEnd = scroll + client >= total - 2;

    const startStop = isAtStart ? 'black 0px' : `transparent 0%, black ${fadeSize}px`;
    const endStop = isAtEnd ? 'black 100%' : `black calc(100% - ${fadeSize}px), transparent 100%`;
    const gradient = `linear-gradient(to ${horizontal ? 'right' : 'bottom'}, ${startStop}, ${endStop})`;

    el.style.maskImage = gradient;
    el.style.webkitMaskImage = gradient;
  }, [direction, fadeSize]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleScroll = () => updateMask(el);
    const handleResize = () => updateMask(el);

    handleScroll();

    el.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    const ro = new ResizeObserver(() => {
      updateMask(el);
    });
    ro.observe(el);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      ro.disconnect();
    };
  }, [updateMask]);

  return ref;
}

export default useScrollMask;
