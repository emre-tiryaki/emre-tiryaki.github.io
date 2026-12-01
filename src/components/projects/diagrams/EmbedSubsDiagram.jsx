import { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { FiFilm, FiMessageSquare, FiArrowRight, FiZap, FiShield, FiLayers, FiRotateCcw } from 'react-icons/fi';
import { useTranslation } from '../../../hooks/translation';
import { THEME_COLORS } from '../../../theme';

/* ani-cli #2009: indirilen .mp4 + .vtt → ffmpeg → altyazı kanalı gömülü tek .mp4.
   Video editörü zaman çizelgesi gibi: her kanal bir şerit, yeni kanal turuncu. */

const { accent, status, surface, text, background } = THEME_COLORS;
const TRACK_COLORS = { video: status.info, audio: status.successSoft, subtitle: accent.light };
const MONO = "'JetBrains Mono', 'Fira Code', ui-monospace, monospace";

// Sabit dalga formu ve altyazı satırları: her render'da aynı görünsün diye deterministik.
const WAVE = [5, 9, 6, 11, 7, 4, 10, 8, 12, 6, 9, 5, 11, 7, 10, 4, 8, 12, 6, 9, 7, 11, 5, 8];
const CUES = [
  { left: 6, width: 18 },
  { left: 32, width: 22 },
  { left: 62, width: 15 },
  { left: 83, width: 12 },
];

function TrackBar({ kind }) {
  const color = TRACK_COLORS[kind];
  if (kind === 'video') {
    return (
      <div
        style={{
          height: '100%',
          borderRadius: '0.25rem',
          background: `repeating-linear-gradient(90deg, ${color} 0 14px, ${background.primary} 14px 16px)`,
          opacity: 0.85,
        }}
      />
    );
  }
  if (kind === 'audio') {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', gap: '2px' }}>
        {WAVE.map((h, i) => (
          <span key={i} style={{ flex: 1, height: `${h + 4}px`, borderRadius: '1px', background: color }} />
        ))}
      </div>
    );
  }
  return (
    <div style={{ position: 'relative', height: '100%' }}>
      {CUES.map((c, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            top: '15%',
            bottom: '15%',
            left: `${c.left}%`,
            width: `${c.width}%`,
            borderRadius: '0.2rem',
            background: color,
          }}
        />
      ))}
    </div>
  );
}

function Track({ kind, label, badge, grow }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '4.25rem 1fr', alignItems: 'center', gap: '0.5rem' }}>
      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: TRACK_COLORS[kind], display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
        {label}
        {badge}
      </span>
      <motion.div style={{ height: '1.1rem', transformOrigin: 'left' }} {...grow}>
        <TrackBar kind={kind} />
      </motion.div>
    </div>
  );
}

function FileCard({ icon, name, highlight, children, anim }) {
  return (
    <motion.div
      {...anim}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.55rem',
        padding: '0.7rem 0.8rem',
        borderRadius: '0.75rem',
        background: highlight ? accent.a08 : surface.white03,
        border: `1px solid ${highlight ? accent.a40 : surface.white08}`,
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: MONO, fontSize: '0.78rem', color: text.primary }}>
        <span style={{ color: text.secondary, display: 'flex' }}>{icon}</span>
        {name}
      </span>
      {children}
    </motion.div>
  );
}

export default function EmbedSubsDiagram() {
  const { t } = useTranslation();
  const k = (key) => t(`projects.diagrams.embedSubs.${key}`);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [run, setRun] = useState(0);

  const play = inView || reduceMotion;
  // Sıra: girdiler → ffmpeg → çıktı → yeni altyazı kanalı uzar.
  const step = (delay, from = { opacity: 0, y: 6 }) =>
    reduceMotion
      ? {}
      : { initial: from, animate: play ? { opacity: 1, y: 0, scale: 1, scaleX: 1 } : from, transition: { duration: 0.45, delay } };

  const caption = (label) => (
    <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: text.muted }}>{label}</span>
  );

  const newBadge = (
    <span style={{ fontSize: '0.58rem', fontWeight: 700, padding: '0 0.3rem', borderRadius: '0.25rem', background: accent.light, color: background.primary }}>
      {k('new')}
    </span>
  );

  const facts = [
    { icon: <FiZap size={13} />, label: k('noReencode') },
    { icon: <FiShield size={13} />, label: k('fallback') },
    { icon: <FiLayers size={13} />, label: k('noDuplicate') },
  ];

  return (
    <figure ref={ref} aria-label={k('summary')} style={{ margin: 0 }} className="@container">
      <div
        key={run}
        style={{ padding: '1rem', borderRadius: '0.9rem', background: surface.white02, border: `1px solid ${surface.white05}` }}
        className="grid grid-cols-1 items-center gap-3 @lg:grid-cols-[1fr_auto_1.15fr]"
      >
        {/* Girdiler: indirilen iki ayrı dosya */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {caption(k('downloaded'))}
          <FileCard icon={<FiFilm size={13} />} name="episode.mp4" anim={step(0)}>
            <Track kind="video" label={k('video')} />
            <Track kind="audio" label={k('audio')} />
          </FileCard>
          <FileCard icon={<FiMessageSquare size={13} />} name="episode.vtt" anim={step(0.15)}>
            <Track kind="subtitle" label={k('subtitle')} />
          </FileCard>
        </div>

        {/* ffmpeg düğümü */}
        <motion.div
          {...step(0.45, { opacity: 0, scale: 0.8 })}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', color: accent.light }}
          aria-hidden="true"
        >
          <FiArrowRight size={18} className="rotate-90 @lg:rotate-0" />
          <span style={{ fontFamily: MONO, fontSize: '0.8rem', fontWeight: 700, padding: '0.3rem 0.65rem', borderRadius: '0.5rem', background: accent.a12, border: `1px solid ${accent.a40}` }}>
            ffmpeg
          </span>
          <span style={{ fontFamily: MONO, fontSize: '0.68rem', color: text.muted }}>-c copy</span>
          <FiArrowRight size={18} className="rotate-90 @lg:rotate-0" />
        </motion.div>

        {/* Çıktı: altyazı kanalı gömülü tek dosya */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {caption(k('result'))}
          <FileCard icon={<FiFilm size={13} />} name="episode.mp4" highlight anim={step(0.75)}>
            <Track kind="video" label={k('video')} />
            <Track kind="audio" label={k('audio')} />
            <Track kind="subtitle" label={k('subtitle')} badge={newBadge} grow={step(1.1, { scaleX: 0 })} />
          </FileCard>
        </div>
      </div>

      <figcaption style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem' }}>
        {facts.map((f) => (
          <span
            key={f.label}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.76rem',
              color: text.secondary,
              padding: '0.3rem 0.65rem',
              borderRadius: '999px',
              background: surface.white04,
              border: `1px solid ${surface.white08}`,
            }}
          >
            <span style={{ color: accent.light, display: 'flex' }}>{f.icon}</span>
            {f.label}
          </span>
        ))}
        {!reduceMotion && (
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            aria-label={k('replay')}
            title={k('replay')}
            style={{
              marginLeft: 'auto',
              display: 'inline-flex',
              padding: '0.4rem',
              borderRadius: '999px',
              background: surface.white04,
              border: `1px solid ${surface.white08}`,
              color: text.secondary,
              cursor: 'pointer',
            }}
          >
            <FiRotateCcw size={13} />
          </button>
        )}
      </figcaption>
    </figure>
  );
}
