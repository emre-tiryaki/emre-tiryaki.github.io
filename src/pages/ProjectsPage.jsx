import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageLayout from '../components/layout/PageLayout';
import ProjectListCard from '../components/projects/ProjectListCard';
import ProjectDetailView from '../components/projects/ProjectDetailView';
import TimelineRow from '../components/experience/TimelineRow';
import { getProjectCategoryKey } from '../components/projects/projectAwards';
import projectsData from '../data/projects.json';
import { useTranslation } from '../hooks/translation';
import { useScrollMask } from '../hooks/useScrollMask';
import { PROJECT_CATEGORY_CONFIG, THEME_COLORS } from '../theme';
import FilterSidebar from '../components/ui/FilterSidebar';
import FilterChips from '../components/ui/FilterChips';
import MobileSheet from '../components/ui/MobileSheet';
import { useMediaQuery, MEDIA } from '../hooks/useMediaQuery';

/* Category key → dot color lookup */
const CATEGORY_DOT_COLOR = {
  all:         '#f97316',
  competition: PROJECT_CATEGORY_CONFIG.competition.color,
  hackathon:   PROJECT_CATEGORY_CONFIG.hackathon.color,
  openSource:  PROJECT_CATEGORY_CONFIG.openSource.color,
};

/* Category key → project flag used for filtering */
const CATEGORY_FLAG = {
  competition: 'isCompetition',
  hackathon:   'isHackathon',
  openSource:  'isOpenSource',
};

const AVAILABLE_CATEGORIES = ['all', 'competition', 'hackathon', 'openSource'];

/* Zaman çizelgesi düğümü rengi: kartın kategori rengiyle aynı */
const nodeColor = (project) => PROJECT_CATEGORY_CONFIG[getProjectCategoryKey(project)]?.color || '#f97316';

export default function ProjectsPage() {
  const { t, tData } = useTranslation();
  const isCompact = useMediaQuery(MEDIA.COMPACT);
  const isPhone = useMediaQuery(MEDIA.PHONE);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState(() => searchParams.get('project'));
  /* ?project=<id> bir grubu ya da katkıyı gösteriyorsa ilgili grubu açık başlat */
  const [expandedIds, setExpandedIds] = useState(() => {
    const id = searchParams.get('project');
    const group = projectsData.find((p) => p.contributions && (p.id === id || p.contributions.some((c) => c.id === id)));
    return new Set(group ? [group.id] : []);
  });

  const listRef = useScrollMask('vertical', 24);
  const detailRef = useScrollMask('vertical', 28);

  /* ?project=<id> ile açılan kartı listede görünür yap (grup kartında aria-pressed yok, aria-expanded var) */
  useEffect(() => {
    if (!searchParams.get('project')) return;
    const list = listRef.current;
    (list?.querySelector('[aria-pressed="true"]') || list?.querySelector('[aria-expanded="true"]'))?.scrollIntoView({ block: 'center' });
  }, [searchParams, listRef]);

  /* ── Filtered project list ── */
  const filtered = useMemo(() => {
    const flag = CATEGORY_FLAG[activeCategory];
    return flag ? projectsData.filter((p) => p[flag]) : projectsData;
  }, [activeCategory]);

  /* ── Active project (persists selection if still visible after filter change) ── */
  const activeProject = useMemo(() => {
    if (!selectedId) return null;
    const flat = filtered.flatMap((p) => (p.contributions ? [p, ...p.contributions] : [p]));
    return flat.find((p) => p.id === selectedId) || null;
  }, [selectedId, filtered]);

  const handleCardClick = (id) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  /* Grup kartı: açılırken grubun genel özetini detayda gösterir, kapanırken özeti kaldırır. */
  const toggleGroup = (id) => {
    const willExpand = !expandedIds.has(id);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (willExpand) next.add(id);
      else next.delete(id);
      return next;
    });
    if (willExpand) setSelectedId(id);
    else setSelectedId((prev) => (prev === id ? null : prev));
  };

  const projectList = (
    filtered.length === 0 ? (
      <p
        style={{
          margin: '2rem auto',
          fontSize: '0.88rem',
          color: THEME_COLORS.text.secondary,
          textAlign: 'center',
        }}
      >
        {t('projects.noResults')}
      </p>
    ) : (
      filtered.map((project, index) => {
        const next = filtered[index + 1];
        const rowProps = {
          color: nodeColor(project),
          nextColor: next ? nodeColor(next) : null,
          listGap: 1,
          columnGap: isPhone ? '0.75rem' : '1.25rem',
        };
        if (!project.contributions) {
          const isSelected = activeProject?.id === project.id;
          return (
            <TimelineRow key={project.id} {...rowProps} selected={isSelected}>
              <ProjectListCard
                project={project}
                isSelected={isSelected}
                onClick={() => handleCardClick(project.id)}
              />
            </TimelineRow>
          );
        }
        const isExpanded = expandedIds.has(project.id);
        const hasActiveChild = project.contributions.some((c) => c.id === activeProject?.id);
        const isGroupSelected = activeProject?.id === project.id || hasActiveChild;
        return (
          <TimelineRow key={project.id} {...rowProps} selected={isGroupSelected}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <ProjectListCard
                project={project}
                isSelected={activeProject?.id === project.id || (hasActiveChild && !isExpanded)}
                groupCount={project.contributions.length}
                isExpanded={isExpanded}
                onClick={() => toggleGroup(project.id)}
              />
              {isExpanded && (
                <div
                  role="group"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    marginLeft: '1.1rem',
                  }}
                >
                  {project.contributions.map((child, childIndex) => {
                    const isLast = childIndex === project.contributions.length - 1;
                    const branch = PROJECT_CATEGORY_CONFIG.openSource.borderActive;
                    return (
                      <div key={child.id} style={{ position: 'relative', paddingLeft: '1.25rem' }}>
                        {/* Tree connector: vertical rail (stops at this branch for the last child) + elbow */}
                        <span
                          aria-hidden
                          style={{
                            position: 'absolute',
                            left: 0,
                            top: '-0.75rem',
                            bottom: isLast ? 'auto' : 0,
                            height: isLast ? 'calc(0.75rem + 1.7rem)' : 'auto',
                            borderLeft: `2px solid ${branch}`,
                          }}
                        />
                        <span
                          aria-hidden
                          style={{
                            position: 'absolute',
                            left: 0,
                            top: '1.7rem',
                            width: '1.25rem',
                            borderTop: `2px solid ${branch}`,
                          }}
                        />
                        <ProjectListCard
                          project={child}
                          isSelected={activeProject?.id === child.id}
                          onClick={() => handleCardClick(child.id)}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </TimelineRow>
        );
      })
    )
  );

  const categoryChipOptions = AVAILABLE_CATEGORIES.map((cat) => ({
    key: cat,
    label: t(`projects.categories.${cat}`),
    color: CATEGORY_DOT_COLOR[cat] || null,
  }));

  /* ── Dar ekran (lg altı): filtre çipleri + tam genişlik liste + tam ekran detay ── */
  if (isCompact) {
    return (
      <PageLayout
        title={t('projects.title')}
        subtitle={t('projects.subtitle')}
        maxWidth="48rem"
        fullHeight
      >
        <FilterChips
          label={t('projects.filter')}
          options={categoryChipOptions}
          active={activeCategory}
          onChange={setActiveCategory}
        />
        <div
          ref={listRef}
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            paddingTop: '0.75rem',
            paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))',
            paddingLeft: '0.15rem',
            paddingRight: '0.15rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            userSelect: 'none',
          }}
        >
          {projectList}
        </div>

        <MobileSheet
          open={Boolean(activeProject)}
          onClose={() => setSelectedId(null)}
          title={activeProject ? tData(activeProject.title) : t('projects.title')}
        >
          <ProjectDetailView project={activeProject} />
        </MobileSheet>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={t('projects.title')}
      subtitle={t('projects.subtitle')}
      maxWidth="100%"
      fullHeight
    >
      {/* ── 3-Column Body ── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          gap: '1.5rem',
          overflow: 'hidden',
          minHeight: 0,
          userSelect: 'none',
        }}
      >
        {/* ══ LEFT: Scrollable project list ══ */}
        <div
          style={{
            width: '470px',
            flexShrink: 0,
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            ref={listRef}
            style={{
              height: '100%',
              overflowY: 'auto',
              paddingTop: '1.25rem',
              paddingBottom: '2.5rem',
              paddingLeft: '1.25rem',
              paddingRight: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(249, 115, 22, 0.3) transparent',
            }}
          >
            {projectList}
          </div>
        </div>

        {/* ══ MIDDLE: Scrollable project detail ══ */}
        <div
          ref={detailRef}
          style={{
            flex: 1,
            minWidth: 0,
            height: '100%',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            paddingTop: '1rem',
            paddingRight: '0.65rem',
            paddingBottom: '2.5rem',
            boxSizing: 'border-box',
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(249, 115, 22, 0.35) transparent',
          }}
        >
          <ProjectDetailView project={activeProject} />
        </div>

        {/* ══ RIGHT: Category filter sidebar ══ */}
        <div
          style={{
            width: '180px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '0.5rem',
            minHeight: 0,
          }}
        >
          <FilterSidebar
            label={t('projects.filter')}
            options={categoryChipOptions}
            active={activeCategory}
            onChange={setActiveCategory}
          />
        </div>
      </div>
    </PageLayout>
  );
}
