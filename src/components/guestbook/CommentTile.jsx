import { useRef } from 'react';
import { FiClock } from 'react-icons/fi';
import { THEME_COLORS } from '../../theme';
import { useTranslation } from '../../hooks/translation';
import CommentAvatar from './CommentAvatar';
import TeamBadge from './TeamBadge';

const { accent, text, status, surface } = THEME_COLORS;

/**
 * Butonun etrafındaki küçük yorum kartı. Konum/dönüş/katman `comment.layout`'tan gelir
 * (CSS değişkenleri; stiller src/index.css `.gb-tile`). Tıklayınca tam yorum açılır.
 */
const DRAG_THRESHOLD = 6; // px; altındaki hareket tıklama sayılır

function rubberband(overshoot, dimension, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
function rubberbandClamp(v, min, max) {
  const span = Math.max(1, max - min);
  if (v < min) return min - rubberband(min - v, span);
  if (v > max) return max + rubberband(v - max, span);
  return v;
}

export default function CommentTile({ comment, pending, extra, place, dragging, onDrag, onDrop, onOpen }) {
  const { t } = useTranslation();
  const { layout } = comment;
  const gesture = useRef(null);
  const suppress = useRef(false); // sürükleme sonrası gelen click'i yut

  // Basılı tutup sürükleme: sahneye göre piksel konumu üretir; eşik aşılmadıysa normal tıklama
  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    suppress.current = false; // touch drags end without a click, so the flag may still be set
    const stage = e.currentTarget.offsetParent.getBoundingClientRect();
    const tile = e.currentTarget.getBoundingClientRect();
    gesture.current = {
      sx: e.clientX,
      sy: e.clientY,
      ox: tile.left + tile.width / 2 - e.clientX,
      oy: tile.top + tile.height / 2 - e.clientY,
      stage,
      // Kartın sahne içinde kalabileceği aralık (CSS clamp ile aynı: yarım kart + 0.25rem)
      hw: e.currentTarget.offsetWidth / 2 + 4,
      hh: e.currentTarget.offsetHeight / 2 + 4,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  // Sürüklerken kenarda sert durmaz, giderek artan dirençle esner; bırakınca sınıra yerleşir
  const pointAt = (g, e, elastic = false) => {
    const fit = (v, half, size) => {
      const min = Math.min(half, size / 2);
      const max = Math.max(size - half, size / 2);
      return elastic ? rubberbandClamp(v, min, max) : Math.min(max, Math.max(min, v));
    };
    return {
      x: fit(e.clientX - g.stage.left + g.ox, g.hw, g.stage.width),
      y: fit(e.clientY - g.stage.top + g.oy, g.hh, g.stage.height),
    };
  };
  const onPointerMove = (e) => {
    const g = gesture.current;
    if (!g) return;
    if (!g.moved && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < DRAG_THRESHOLD) return;
    g.moved = true;
    const p = pointAt(g, e, true);
    onDrag(p.x, p.y);
  };
  const onPointerUp = (e) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g?.moved) return;
    const p = pointAt(g, e);
    onDrop(p.x, p.y);
    suppress.current = true;
  };
  const handleClick = () => {
    if (suppress.current) {
      suppress.current = false;
      return;
    }
    onOpen(comment);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        gesture.current = null;
        if (dragging) onDrop(place.x, place.y);
      }}
      className={`gb-tile${extra ? ' gb-tile--extra' : ''}${dragging ? ' gb-tile--drag' : ''}`}
      aria-label={`${comment.name}${pending ? `, ${t('guestbook.pending')}` : ''}`}
      style={{
        '--x': place ? `${place.x}px` : layout.x,
        '--y': place ? `${place.y}px` : layout.y,
        '--r': `${layout.rotate}deg`,
        '--z': layout.z,
        '--d': `${layout.delay}ms`,
        animation: layout.still ? 'none' : undefined, // önceden gösterilmiş kart tekrar canlanmaz
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5em',
        padding: '0.8em 0.95em',
        fontSize: 'calc(1rem * var(--gb-k, 1))',
        textAlign: 'left',
        cursor: 'pointer',
        borderRadius: '1.1em',
        background: 'rgba(18, 18, 18, 0.92)',
        border: `1px solid ${pending ? accent.borderSubtle : surface.white12}`,
        boxShadow: THEME_COLORS.card.shadow,
        font: 'inherit',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.6em', minWidth: 0 }}>
        <CommentAvatar
          avatar={comment.avatar}
          fallback={comment.fallbackAvatar}
          name={comment.name}
          imgSize={28}
          style={{ width: '2.4em', height: '2.4em' }}
          letterStyle={{ fontSize: '1em' }}
        />
        <strong
          style={{
            color: text.primary,
            fontSize: '0.95em',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          {comment.name}
        </strong>
        <TeamBadge id={comment.teamMemberId} small />
        {pending && <FiClock aria-hidden="true" size={14} color={status.warningSoft} style={{ flexShrink: 0 }} />}
      </span>
      <span
        style={{
          color: text.secondary,
          fontSize: '0.88em',
          lineHeight: 1.45,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 4,
          WebkitBoxOrient: 'vertical',
          overflowWrap: 'anywhere',
        }}
      >
        {comment.message}
      </span>
    </button>
  );
}
