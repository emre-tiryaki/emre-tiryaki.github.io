import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FiExternalLink } from 'react-icons/fi';
import { useTranslation } from '../../hooks/translation';
import { GITHUB_USERNAME, readCache, loadContributions } from '../../lib/githubContributions';
import { THEME_COLORS } from '../../theme';

const { accent, surface } = THEME_COLORS;

function countToColor(n) {
  if (n === 0)  return THEME_COLORS.background.tertiary;
  // Tek renk tonu, artan opaklık: yoğunluk tek bir ölçek olarak okunur
  if (n < 4)   return accent.a35;
  if (n < 8)   return accent.a60;
  if (n < 16)  return 'rgba(249, 115, 22, 0.8)';
  return accent.primary;
}

/* Derive month label positions from weeks */
function monthLabels(weeks, cellW, cellH, gap, locale) {
  const seen = new Set();
  const labels = weeks.flatMap((week, wi) => {
    const d = new Date(week.firstDay + 'T12:00:00');
    const month = week.firstDay.slice(0, 7); // with the year: the calendar starts and ends in the same month
    if (seen.has(month)) return [];
    seen.add(month);
    return [{ month, name: d.toLocaleString(locale, { month: 'short' }), x: wi * (cellW + gap) }];
  });
  // The first column can be the last week of a month: drop its label when the next one would overlap it
  if (labels[1]?.x - labels[0].x < 24) labels.shift();
  return labels;
}

// Rows 1/3/5 = Mon/Wed/Fri; 2023-12-31 is a Sunday, so day 31 + row lands on that weekday.
const dayLabel = (row, locale) => new Date(2023, 11, 31 + row).toLocaleDateString(locale, { weekday: 'short' });
const DAY_LABEL_ROWS = [1, 3, 5];

/* Portal tooltip — escapes all overflow containers */
function TooltipPortal({ x, y, date, count, lang, t }) {
  const text = count === 0
    ? t('about.githubNoContributions')
    : (count === 1 ? t('about.githubContributionSingle', { n: count }) : t('about.githubContributionMultiple', { n: count }));

  const dateStr = new Date(date + 'T12:00:00').toLocaleDateString(
    lang === 'tr' ? 'tr-TR' : 'en-US',
    { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
  );

  return createPortal(
    <div
      style={{
        position: 'fixed',
        left: x,
        top: y,
        transform: 'translate(-50%, -100%)',
        marginTop: -8,
        zIndex: 99999,
        pointerEvents: 'none',
        background: 'rgba(10,10,10,0.97)',
        border: `1px solid ${accent.a50}`,
        borderRadius: '0.5rem',
        padding: '0.3rem 0.65rem',
        fontSize: '0.7rem',
        color: '#e2e8f0',
        whiteSpace: 'nowrap',
        boxShadow: `0 4px 20px ${surface.black70}`,
      }}
    >
      {lang === 'tr' && <><span>{dateStr}</span>{t('about.githubTooltipOn')}</>}
      <span style={{ color: accent.light, fontWeight: 700 }}>{text}</span>
      {lang !== 'tr' && <>{t('about.githubTooltipOn')}<span>{dateStr}</span></>}
    </div>,
    document.body
  );
}

export default function GitHubActivity() {
  const { t, lang } = useTranslation();
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const [weeks, setWeeks]       = useState([]);
  const [total, setTotal]       = useState(0);
  const [status, setStatus]     = useState('loading');
  const [tooltip, setTooltip]   = useState(null);
  const [svgWidth, setSvgWidth] = useState(600);
  const wrapperRef              = useRef(null);

  /* Measure container width for responsive SVG */
  useEffect(() => {
    if (!wrapperRef.current) return;
    const ro = new ResizeObserver(entries => {
      setSvgWidth(entries[0].contentRect.width);
    });
    ro.observe(wrapperRef.current);
    setSvgWidth(wrapperRef.current.clientWidth);
    return () => ro.disconnect();
  }, []);

  /* Fetch — veri çoğunlukla arka plan ön yüklemesiyle önbellekte hazırdır */
  useEffect(() => {
    const cached = readCache();
    if (cached) {
      queueMicrotask(() => {
        setWeeks(cached.weeks);
        setTotal(cached.total);
        setStatus('ok');
      });
      return;
    }

    // Ön yükleme sürüyorsa aynı promise paylaşılır (çift istek atılmaz)
    let cancelled = false;
    loadContributions()
      .then((payload) => {
        if (cancelled) return;
        setWeeks(payload.weeks);
        setTotal(payload.total);
        setStatus('ok');
      })
      .catch(() => { if (!cancelled) setStatus('error'); });
    return () => { cancelled = true; };
  }, []);

  /* SVG layout math */
  const DAY_LABEL_W = 28;
  const MONTH_LABEL_H = 18;
  const LEGEND_H = 22;
  const GAP = 2;
  const MIN_CELL = 8;
  /* Dar ekranda 53 hafta sığmaz: sadece sığan en son haftalar gösterilir (taşma yerine) */
  const maxFitWeeks = Math.max(1, Math.floor((svgWidth - DAY_LABEL_W + GAP) / (MIN_CELL + GAP)));
  const visibleWeeks = weeks.length > maxFitWeeks ? weeks.slice(-maxFitWeeks) : weeks;
  const numWeeks = visibleWeeks.length || Math.min(53, maxFitWeeks);
  /* cellW fills exactly the available width */
  const cellW = Math.max(MIN_CELL, Math.floor((svgWidth - DAY_LABEL_W - (numWeeks - 1) * GAP) / numWeeks));
  const cellH = cellW;    /* square cells */
  const STEP_X = cellW + GAP;
  const STEP_Y = cellH + GAP;
  const gridH = 7 * STEP_Y - GAP;
  const svgH  = MONTH_LABEL_H + gridH + LEGEND_H + 8;

  const months = visibleWeeks.length ? monthLabels(visibleWeeks, cellW, cellH, GAP, locale) : [];

  const handleMouseEnter = useCallback((e, day) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      x: rect.left + rect.width / 2,
      y: rect.top - 6,
      date: day.date,
      count: day.contributionCount,
    });
  }, []);

  const handleMouseLeave = useCallback(() => setTooltip(null), []);

  /* Dokunmatik: hücreye dokununca tooltip birkaç saniye görünür */
  const tapTimer = useRef(null);
  const handleTap = useCallback((e, day) => {
    handleMouseEnter(e, day);
    clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => setTooltip(null), 2500);
  }, [handleMouseEnter]);
  useEffect(() => () => clearTimeout(tapTimer.current), []);

  return (
    <div
      style={{
        background: surface.white03,
        border: `1px solid ${surface.white08}`,
        borderRadius: '1rem',
        padding: '1.25rem clamp(1rem, 4vw, 1.5rem)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: '0.75rem', marginBottom: '1rem' }}>
        <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1' }}>
          {status === 'ok' && (
            <>
              <span style={{ color: accent.light, fontWeight: 700 }}>{total.toLocaleString(locale)}</span>
              {' '}{t('about.githubContributionsYear')}
            </>
          )}
          {status !== 'ok' && (
            <span style={{ color: THEME_COLORS.text.secondary, fontSize: '0.75rem' }}>{t('about.githubActivity')}</span>
          )}
        </p>
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank" rel="noreferrer"
          style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: THEME_COLORS.text.secondary, textDecoration: 'none', minHeight: '2.25rem', paddingLeft: '0.5rem', marginTop: '-0.5rem', marginBottom: '-0.5rem' }}
          onMouseEnter={e => e.currentTarget.style.color = accent.light}
          onMouseLeave={e => e.currentTarget.style.color = THEME_COLORS.text.secondary}
        >
          @{GITHUB_USERNAME} <FiExternalLink size={10} />
        </a>
      </div>

      {/* SVG container — ref for width measurement */}
      <div ref={wrapperRef} style={{ width: '100%' }}>

        {/* Loading skeleton */}
        {status === 'loading' && (
          <svg width="100%" height={svgH} style={{ display: 'block' }}>
            {Array.from({ length: numWeeks }).map((_, wi) =>
              Array.from({ length: 7 }).map((_, di) => (
                <rect
                  key={`${wi}-${di}`}
                  x={DAY_LABEL_W + wi * STEP_X}
                  y={MONTH_LABEL_H + di * STEP_Y}
                  width={cellW} height={cellH} rx={2}
                  fill="#1e293b" opacity={0.6 + 0.1 * ((wi + di) % 4)}
                />
              ))
            )}
          </svg>
        )}

        {status === 'error' && (
          <p style={{ color: THEME_COLORS.text.secondary, fontSize: '0.75rem', textAlign: 'center', padding: '2rem 0' }}>
            {t('about.githubError')}
          </p>
        )}

        {status === 'ok' && weeks.length > 0 && (
          <svg
            width="100%"
            height={svgH}
            style={{ display: 'block', overflow: 'visible' }}
          >
            {/* Month labels */}
            {months.map(({ month, name, x }) => (
              <text
                key={month}
                x={DAY_LABEL_W + x}
                y={MONTH_LABEL_H - 4}
                fontSize={10}
                fill={THEME_COLORS.text.secondary}
              >
                {name}
              </text>
            ))}

            {/* Day-of-week labels */}
            {DAY_LABEL_ROWS.map((row) => (
              <text
                key={row}
                x={DAY_LABEL_W - 4}
                y={MONTH_LABEL_H + row * STEP_Y + cellH / 2 + 3}
                fontSize={9}
                fill={THEME_COLORS.text.secondary}
                textAnchor="end"
              >
                {dayLabel(row, locale)}
              </text>
            ))}

            {/* Contribution cells */}
            {visibleWeeks.map((week, wi) =>
              week.contributionDays.map((day) => (
                <rect
                  key={day.date}
                  x={DAY_LABEL_W + wi * STEP_X}
                  y={MONTH_LABEL_H + day.weekday * STEP_Y}
                  width={cellW}
                  height={cellH}
                  rx={2}
                  fill={countToColor(day.contributionCount)}
                  stroke={surface.white04}
                  strokeWidth={0.5}
                  style={{ cursor: 'pointer', transition: 'filter 0.1s' }}
                  onMouseEnter={e => { e.currentTarget.setAttribute('filter', 'brightness(1.5)'); handleMouseEnter(e, day); }}
                  onMouseLeave={e => { e.currentTarget.removeAttribute('filter'); handleMouseLeave(); }}
                  onPointerUp={e => { if (e.pointerType !== 'mouse') handleTap(e, day); }}
                />
              ))
            )}

            {/* Legend */}
            {(() => {
              const legendY = MONTH_LABEL_H + gridH + 10;
              const samples = [0, 2, 5, 10, 16];
              const legendX = DAY_LABEL_W;
              return (
                <>
                  <text x={legendX} y={legendY + cellH - 1} fontSize={9} fill={THEME_COLORS.text.secondary}>{t('about.githubLess')}</text>
                  {samples.map((n, i) => (
                    <rect
                      key={n}
                      x={legendX + 28 + i * (cellW + 3)}
                      y={legendY}
                      width={cellW} height={cellH} rx={2}
                      fill={countToColor(n)}
                      stroke={surface.white04} strokeWidth={0.5}
                    />
                  ))}
                  <text x={legendX + 28 + samples.length * (cellW + 3) + 3} y={legendY + cellH - 1} fontSize={9} fill={THEME_COLORS.text.secondary}>{t('about.githubMore')}</text>
                </>
              );
            })()}
          </svg>
        )}
      </div>

      {/* Portal tooltip — renders into body, escapes all overflow */}
      {tooltip && <TooltipPortal {...tooltip} lang={lang} t={t} />}
    </div>
  );
}
