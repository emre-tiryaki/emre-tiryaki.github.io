import { useState, useEffect, useRef } from 'react';
import { useTranslation } from '../../hooks/translation';
import { PERSONAL_PHOTOS } from '../../lib/media';

const CAROUSEL_KEY = 'portfolio-carousel-index';

const photos = PERSONAL_PHOTOS;

export default function PhotoCarousel() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(() => {
    let saved = NaN;
    try { saved = parseInt(localStorage.getItem(CAROUSEL_KEY), 10); } catch { /* storage blocked */ }
    return saved >= 0 && saved < photos.length ? saved : 0;
  });

  const total = photos.length;
  const handlePrev = () => setIndex((p) => (p - 1 + total) % total);
  const handleNext = () => setIndex((p) => (p + 1) % total);
  const containerRef = useRef(null);
  const swipe = useRef(null);

  // Kaydırma: fotoğraflar parmağı takip etmez. Yatay hareket 30px'i geçtiği anda
  // tek bir fotoğraf geçilir; aynı hamle bir daha çevirmez. Dikey hareket sayfaya kalır.
  const SWIPE_DISTANCE = 30;
  const swipeHandlers = {
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button')) return;
      swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    },
    onPointerMove: (e) => {
      const d = swipe.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) { swipe.current = null; return; }
      if (Math.abs(dx) < SWIPE_DISTANCE) return;
      swipe.current = null;
      if (dx < 0) handleNext(); else handlePrev();
    },
    onPointerUp: () => { swipe.current = null; },
    onPointerCancel: () => { swipe.current = null; },
  };

  useEffect(() => {
    try { localStorage.setItem(CAROUSEL_KEY, String(index)); } catch { /* storage blocked */ }
  }, [index]);

  // Fare tekerleği: her tık (satır/sayfa modu ya da yatay bileşensiz tam sayı ≥100 delta)
  // bir fotoğraf geçer; hızlı art arda tıklar düşürülmez.
  // Touchpad: ilk belirgin kaydırmada tek fotoğraf geçilir; hamle ataletle uzun sürer,
  // hamle bitene (kısa sessizlik) kadar yeni geçiş yapılmaz.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || total < 2) return undefined;
    const LINE = 16;
    const STEP = 30;
    let acc = 0;
    let locked = false;
    let idle = null;

    const onWheel = (e) => {
      const unit = e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? el.offsetHeight : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (!delta) return;
      e.preventDefault();

      const discrete = e.deltaMode !== 0 || (e.deltaX === 0 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 100);
      if (discrete) {
        if (delta > 0) handleNext(); else handlePrev();
        acc = 0;
        return;
      }

      clearTimeout(idle);
      idle = setTimeout(() => { locked = false; acc = 0; }, 160);
      if (locked) return;
      acc += delta;
      if (Math.abs(acc) < STEP) return;
      if (acc > 0) handleNext(); else handlePrev();
      locked = true;
      acc = 0;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      clearTimeout(idle);
    };
  }, [total]); // eslint-disable-line react-hooks/exhaustive-deps

  if (total === 0) {
    return (
      <div className="carousel-container flex items-center justify-center">
        <span className="text-neutral-500 text-sm">{t('about.noPhotos')}</span>
      </div>
    );
  }

  const leftIndex = (index - 1 + total) % total;
  const rightIndex = (index + 1) % total;

  const getSlot = (i) => {
    if (i === index) return 'center';
    if (i === leftIndex) return 'left';
    if (i === rightIndex) return 'right';
    return 'hidden';
  };

  return (
    <div
      ref={containerRef}
      className="carousel-container"
      id="photo-carousel"
      {...(total > 1 ? swipeHandlers : {})}
    >
      <div className="carousel-stage">
        {photos.map((photo, i) => {
          const slot = getSlot(i);
          return (
            <div
              key={photo}
              className={`carousel-slide carousel-slide--${slot}`}
            >
              <img
                src={photo}
                alt={t('about.photoAlt', { n: i + 1 })}
                draggable="false"
              />
            </div>
          );
        })}
      </div>

      {total > 1 && (
        <>
          <button
            className="carousel-arrow carousel-arrow--prev"
            onClick={handlePrev}
            aria-label={t('about.carouselPrev')}
          >
            ‹
          </button>
          <button
            className="carousel-arrow carousel-arrow--next"
            onClick={handleNext}
            aria-label={t('about.carouselNext')}
          >
            ›
          </button>
          <div className="carousel-indicators">
            {photos.map((_, i) => (
              <button
                key={i}
                className={`carousel-indicator${i === index ? ' active' : ''}`}
                onClick={() => setIndex(i)}
                aria-label={t('about.carouselPhotoN', { n: i + 1 })}
                aria-current={i === index ? 'true' : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
