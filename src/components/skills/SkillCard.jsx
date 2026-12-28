import { useState, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from '../../hooks/translation';
import { useTapTooltip } from '../../hooks/useTapTooltip';
import { AGENT_ICONS, getSkillIconSrc } from '../../lib/media';
import { THEME_COLORS } from '../../theme';

const { accent, surface } = THEME_COLORS;

// Gizli/özel ikonlar: lazy yükleme ve onError uygulanmaz
const PLAIN_CUSTOM_ICONS = new Set(['custom:ollama', 'custom:tokio', 'custom:websocket']);
const AGENT_ICON_KEYS = ['custom:hermes', 'custom:agent', 'custom:ai-agents'];

// Icons are decorative (alt=""): the skill name is already shown as text under them
function SkillIcon({ icon, name, activeAgentIcon }) {
  if (PLAIN_CUSTOM_ICONS.has(icon)) {
    return (
      <img
        src={getSkillIconSrc(icon)}
        alt=""
        width={40}
        height={40}
        style={icon === 'custom:ollama' ? { objectFit: 'contain', borderRadius: '0.375rem' } : { objectFit: 'contain' }}
      />
    );
  }
  if (AGENT_ICON_KEYS.includes(icon)) {
    const currentSrc = activeAgentIcon || (AGENT_ICONS.length > 0 ? AGENT_ICONS[0] : null);
    if (currentSrc) {
      return (
        <img
          key={currentSrc}
          src={currentSrc}
          alt=""
          width={40}
          height={40}
          style={{ objectFit: 'contain', transition: 'transform 0.15s ease' }}
        />
      );
    }
  }
  if (icon) {
    return (
      <img
        src={getSkillIconSrc(icon)}
        alt=""
        width={40}
        height={40}
        loading="lazy"
        style={{ objectFit: 'contain' }}
        onError={e => e.currentTarget.style.display = 'none'}
      />
    );
  }
  return (
    <div style={{
      width: 40, height: 40, borderRadius: '0.5rem',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: '1rem', color: accent.primary,
      background: accent.a12, border: `1px solid ${accent.a20}`,
    }}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

/** Portal tooltip — renders into document.body to escape all overflow:hidden containers */
export function TooltipPortal({ anchorRef, name, text }) {
  const tooltipRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0, showBelow: false, ready: false });

  useLayoutEffect(() => {
    if (!anchorRef.current || !tooltipRef.current) return;
    const anchor  = anchorRef.current.getBoundingClientRect();
    const tooltip = tooltipRef.current.getBoundingClientRect();
    const GAP = 10;
    const TOOLTIP_W = tooltip.width;
    const TOOLTIP_H = tooltip.height;

    // Prefer above; fall back to below if not enough room
    const showBelow = anchor.top - TOOLTIP_H - GAP < 8;
    const top = showBelow
      ? anchor.bottom + GAP
      : anchor.top - TOOLTIP_H - GAP;

    // Center horizontally, clamp within viewport
    let left = anchor.left + anchor.width / 2 - TOOLTIP_W / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - TOOLTIP_W - 8));

    setPos({ top, left, showBelow, ready: true });
  }, [anchorRef]);

  const arrowStyle = pos.showBelow
    ? { borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderBottom: `5px solid ${accent.a50}`, bottom: '100%', marginBottom: 0 }
    : { borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop:  `5px solid ${accent.a50}`, top: '100%' };

  return createPortal(
    <div
      ref={tooltipRef}
      style={{
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        zIndex: 99999,
        width: '13rem',
        pointerEvents: 'none',
        opacity: pos.ready ? 1 : 0,
        transition: 'opacity 0.12s ease',
      }}
    >
      <div style={{
        padding: '0.75rem',
        borderRadius: '0.75rem',
        fontSize: '0.7rem',
        color: '#e2e8f0',
        lineHeight: 1.5,
        background: 'rgba(12,12,12,0.98)',
        border: `1px solid ${accent.a50}`,
        boxShadow: `0 8px 32px ${surface.black70}, 0 0 0 1px ${accent.bgSubtle}`,
      }}>
        <div style={{ fontWeight: 700, color: accent.light, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          💬 <span>{name}</span>
        </div>
        {text}
      </div>
      {/* Arrow */}
      <div style={{
        position: 'absolute', left: '50%',
        transform: 'translateX(-50%)',
        width: 0, height: 0,
        ...arrowStyle,
      }} />
    </div>,
    document.body
  );
}

export default function SkillCard({ name, icon, comment }) {
  const [agentIconIndex, setAgentIconIndex] = useState(0);
  const cardRef = useRef(null);
  // Fare: hover; dokunmatik: dokun-aç/kapa; klavye: odak — yorum içeriği her cihazda erişilebilir
  const [hovered, tooltipHandlers] = useTapTooltip(cardRef);
  const { tData } = useTranslation();
  const commentText = comment ? tData(comment) : null;

  const isAgent = AGENT_ICON_KEYS.includes(icon) || name === 'AI Agents';

  const randomizeAgentIcon = () => {
    if (isAgent) {
      setAgentIconIndex(prev => {
        let next;
        do {
          next = Math.floor(Math.random() * AGENT_ICONS.length);
        } while (next === prev && AGENT_ICONS.length > 1);
        return next;
      });
    }
  };

  return (
    <div
      ref={cardRef}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.6rem',
        padding: '1rem 0.5rem',
        borderRadius: '0.75rem',
        cursor: commentText ? 'pointer' : 'default',
        userSelect: 'none',
        minWidth: 0,
        background: surface.white03,
        border: `1px solid ${surface.white06}`,
        transition: 'all 0.18s ease',
      }}
      {...(commentText ? {
        ...tooltipHandlers,
        role: 'button',
        tabIndex: 0,
        'aria-expanded': hovered,
        'aria-label': `${name}: ${commentText}`,
      } : {})}
      onMouseEnter={e => {
        randomizeAgentIcon();
        e.currentTarget.style.borderColor = 'rgba(249,115,22,0.55)';
        e.currentTarget.style.background   = 'rgba(249,115,22,0.07)';
        e.currentTarget.style.transform    = 'scale(1.05) translateY(-2px)';
        e.currentTarget.style.boxShadow    = `0 6px 20px ${accent.a15}`;
      }}
      onMouseLeave={e => {
        randomizeAgentIcon();
        e.currentTarget.style.borderColor = surface.white06;
        e.currentTarget.style.background   = surface.white03;
        e.currentTarget.style.transform    = '';
        e.currentTarget.style.boxShadow    = '';
      }}
    >
      <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <SkillIcon icon={icon} name={name} activeAgentIcon={isAgent ? AGENT_ICONS[agentIconIndex] : null} />
      </div>
      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#cbd5e1', textAlign: 'center', lineHeight: 1.3, maxWidth: '100%', overflowWrap: 'anywhere' }}>
        {name}
      </span>

      {/* Portal tooltip — escapes overflow:hidden, always fully visible */}
      {hovered && commentText && (
        <TooltipPortal anchorRef={cardRef} name={name} text={commentText} />
      )}
    </div>
  );
}
