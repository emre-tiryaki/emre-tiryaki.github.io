import { useState, useEffect, useRef } from 'react';
import { useTranslation } from '../../hooks/translation';
import { PERSONAL_PHOTOS } from '../../lib/media';
import { project, releaseVelocity } from '../../lib/gesture';

const CAROUSEL_KEY = 'portfolio-carousel-index';

const photos = PERSONAL_PHOTOS;

export default function PhotoCarousel() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(() => {
    const saved = parseInt(localStorage.getItem(CAROUSEL_KEY), 10);
    return saved >= 0 && saved < photos.length ? saved : 0;
  });

  const total = photos.length;
  const handlePrev = () => setIndex((p) => (p - 1 + total) % total);
  const handleNext = () => setIndex((p) => (p + 1) % total);
  const stageRef = useRef(null);
  const drag = useRef(null);

  // Parmakla 1:1 sürükleme. ~10px'lik eşikten sonra yön belli olur; dikeyse sayfa kayar.
  // Bırakınca hız ile varış noktası tahmin edilir: hızlı küçük bir fiske de sayfa çevirir.
  const setDrag = (px, live) => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--drag', `${px}px`);
    el.classList.toggle('carousel-stage--dragging', live);
  };
  const swipeHandlers = {
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button')) return;
      drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, axis: null, history: [{ x: e.clientX, t: e.timeStamp }] };
    },
    onPointerMove: (e) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.axis) {
        if (Math.hypot(dx, dy) < 10) return;
        d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (d.axis === 'y') { drag.current = null; return; }
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      d.history.push({ x: e.clientX, t: e.timeStamp });
      if (d.history.length > 6) d.history.shift();
      setDrag(dx, true);
    },
    onPointerUp: (e) => {
      const d = drag.current;
      drag.current = null;
      if (!d?.axis) return;
      const dx = e.clientX - d.x;
      const landing = dx + project(releaseVelocity(d.history), 0.99);
      const width = stageRef.current?.offsetWidth || 300;
      setDrag(0, false);
      if (landing < -width * 0.3) handleNext();
      else if (landing > width * 0.3) handlePrev();
    },
    onPointerCancel: () => {
      drag.current = null;
      setDrag(0, false);
    },
  };

  useEffect(() => {
    localStorage.setItem(CAROUSEL_KEY, String(index));
  }, [index]);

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
      className="carousel-container"
      id="photo-carousel"
      {...(total > 1 ? swipeHandlers : {})}
    >
      <div className="carousel-stage" ref={stageRef}>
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
