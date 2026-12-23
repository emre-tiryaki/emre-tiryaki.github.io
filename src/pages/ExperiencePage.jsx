import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageLayout from '../components/layout/PageLayout';
import ExperienceCard from '../components/experience/ExperienceCard';
import TimelineRow from '../components/experience/TimelineRow';
import ExperienceDetailView from '../components/experience/ExperienceDetailView';
import experienceData from '../data/experience.json';
import projectsData from '../data/projects.json';
import { useTranslation } from '../hooks/translation';
import { useScrollMask } from '../hooks/useScrollMask';
import { EXPERIENCE_TYPE_CONFIG } from '../theme';
import FilterSidebar from '../components/ui/FilterSidebar';
import FilterChips from '../components/ui/FilterChips';
import MobileSheet from '../components/ui/MobileSheet';
import { useMediaQuery, MEDIA } from '../hooks/useMediaQuery';

const TYPE_DOT_COLOR = Object.fromEntries(
  Object.entries(EXPERIENCE_TYPE_CONFIG).map(([type, cfg]) => [type, cfg.dotColor])
);

const availableTypes = ['all', ...Object.keys(EXPERIENCE_TYPE_CONFIG)];

export default function ExperiencePage() {
  const { t } = useTranslation();
  const isCompact = useMediaQuery(MEDIA.COMPACT);
  const isPhone = useMediaQuery(MEDIA.PHONE);
  const [activeType, setActiveType] = useState('all');
  const [searchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState(() => searchParams.get('exp'));

  const timelineRef = useScrollMask('vertical', 24);
  const detailRef = useScrollMask('vertical', 28);

  /* ?exp=<id> ile açılan kartı listede görünür yap */
  useEffect(() => {
    if (searchParams.get('exp')) timelineRef.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
  }, [searchParams, timelineRef]);

  const sorted = useMemo(
    () => [...experienceData].sort((a, b) => (b.startDate || b.date || '').localeCompare(a.startDate || a.date || '')),
    []
  );

  const filtered = useMemo(
    () => activeType === 'all' ? sorted : sorted.filter(e => e.type === activeType),
    [activeType, sorted]
  );

  const activeExperience = useMemo(() => {
    if (!selectedId) return null;
    return filtered.find(e => e.id === selectedId) || null;
  }, [selectedId, filtered]);

  const handleCardClick = (id) => {
    setSelectedId(prev => (prev === id ? null : id));
  };

  const timelineItems = (
    filtered.map((item, index) => {
      const dotColor = TYPE_DOT_COLOR[item.type] || '#f97316';
      const nextItem = filtered[index + 1];
      const nextColor = nextItem ? (TYPE_DOT_COLOR[nextItem.type] || '#f97316') : null;
      const isSelected = activeExperience?.id === item.id;

      return (
        <TimelineRow
          key={item.id}
          color={dotColor}
          nextColor={nextColor}
          selected={isSelected}
          listGap={isCompact ? 1 : 1.25}
          columnGap={isPhone ? '0.75rem' : '1.25rem'}
        >
          <ExperienceCard
            {...item}
            isSelected={isSelected}
            onClick={() => handleCardClick(item.id)}
          />
        </TimelineRow>
      );
    })
  );

  const typeChipOptions = availableTypes.map((type) => ({
    key: type,
    label: t(`experience.types.${type}`),
    color: TYPE_DOT_COLOR[type] || null,
  }));

  /* ── Dar ekran (lg altı): filtre çipleri + tam genişlik liste + tam ekran detay ── */
  if (isCompact) {
    return (
      <PageLayout
        title={t('experience.title')}
        subtitle={t('experience.subtitle')}
        maxWidth="48rem"
        fullHeight
      >
        <FilterChips
          label={t('experience.filter')}
          options={typeChipOptions}
          active={activeType}
          onChange={setActiveType}
        />
        <div
          ref={timelineRef}
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            paddingTop: '0.75rem',
            paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))',
            paddingLeft: isPhone ? '0.15rem' : '0.5rem',
            paddingRight: isPhone ? '0.15rem' : '0.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            userSelect: 'none',
          }}
        >
          {timelineItems}
        </div>

        <MobileSheet
          open={Boolean(activeExperience)}
          onClose={() => setSelectedId(null)}
          title={activeExperience?.company || t('experience.title')}
        >
          <ExperienceDetailView experience={activeExperience} projectsData={projectsData} />
        </MobileSheet>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={t('experience.title')}
      subtitle={t('experience.subtitle')}
      maxWidth="100%"
      fullHeight
    >
      {/* Body: 3-column layout filling remaining height */}
      <div style={{
        flex: 1,
        display: 'flex',
        gap: '1.5rem',
        overflow: 'hidden',
        minHeight: 0,
        userSelect: 'none',
      }}>

        {/* ── LEFT: Scrollable experience timeline ── */}
        <div style={{
          width: '470px',
          flexShrink: 0,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Scrollable list with generous padding so glows and shadows are never clipped */}
          <div
            ref={timelineRef}
            style={{
              height: '100%',
              overflowY: 'auto',
              paddingTop: '1.25rem',
              paddingBottom: '2.5rem',
              paddingLeft: '1.25rem',
              paddingRight: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              position: 'relative',
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(249, 115, 22, 0.3) transparent',
            }}
          >
            {timelineItems}
          </div>
        </div>

        {/* ── MIDDLE: Scrollable Experience Detail View ── */}
        <div
          ref={detailRef}
          style={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            overflowY: 'auto',
            paddingTop: '1rem',
            paddingRight: '0.65rem',
            paddingBottom: '2.5rem',
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(249, 115, 22, 0.35) transparent',
          }}
        >
          <ExperienceDetailView
            experience={activeExperience}
            projectsData={projectsData}
          />
        </div>

        {/* ── RIGHT: Filter sidebar ── */}
        <div style={{
          width: '180px',
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '0.5rem',
          minHeight: 0,
        }}>
          <FilterSidebar
            label={t('experience.filter')}
            options={typeChipOptions}
            active={activeType}
            onChange={setActiveType}
          />
        </div>
      </div>
    </PageLayout>
  );
}
