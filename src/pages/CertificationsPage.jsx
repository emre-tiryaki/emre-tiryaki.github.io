import { useMemo, useState } from 'react';
import { FiAward } from 'react-icons/fi';
import PageLayout from '../components/layout/PageLayout';
import CertificationCard from '../components/certifications/CertificationCard';
import PdfModal from '../components/ui/PdfModal';
import certificationsData from '../data/certifications.json';
import { useTranslation } from '../hooks/translation';
import { useScrollMask } from '../hooks/useScrollMask';
import { THEME_COLORS } from '../theme';

const { accent, surface } = THEME_COLORS;

const HEADER_STYLES = {
  compact: {
    background: `linear-gradient(90deg, ${accent.a08} 0%, ${surface.white025} 80%, transparent 100%)`,
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
  },
  wide: {
    background: `linear-gradient(90deg, ${accent.bgSubtle} 0%, ${surface.white03} 70%, transparent 100%)`,
    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.35)',
  },
};

function GroupHeader({ variant, certs }) {
  const { t, tData } = useTranslation();
  return (
    <div
      className="flex items-center justify-between gap-3 px-5 py-2.5 rounded-xl select-none"
      style={{
        ...HEADER_STYLES[variant],
        border: `1px solid ${surface.white08}`,
        marginBottom: '1rem',
      }}
    >
      <h2
        className="text-xs font-extrabold uppercase tracking-wider text-slate-100 m-0"
        style={{ paddingLeft: '0.5rem' }}
      >
        {tData(certs[0].authority)}
      </h2>

      {certs.length > 1 && (
        <span
          style={{
            padding: '0.25rem 0.65rem',
            borderRadius: '0.5rem',
            fontSize: '0.75rem',
            fontWeight: 700,
            background: accent.a12,
            border: `1px solid ${accent.a35}`,
            color: accent.light,
            whiteSpace: 'nowrap',
          }}
        >
          {t('certifications.countLabel', { n: certs.length })}
        </span>
      )}
    </div>
  );
}

export default function CertificationsPage() {
  const { t } = useTranslation();
  const [scrollRef, maskStyle] = useScrollMask('vertical', 24);
  const [activePdf, setActivePdf] = useState(null);

  const { multiGroups, compactGroups } = useMemo(() => {
    const map = new Map();
    certificationsData.forEach((cert) => {
      const key = typeof cert.authority === 'object' ? cert.authority.tr : cert.authority;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(cert);
    });
    const multi = [];
    const compact = [];
    map.forEach((certs, key) => {
      if (certs.length <= 2) {
        compact.push([key, certs]);
      } else {
        multi.push([key, certs]);
      }
    });
    return { multiGroups: multi, compactGroups: compact };
  }, []);

  return (
    <PageLayout
      title={t('certifications.title')}
      subtitle={t('certifications.subtitle')}
      maxWidth="76rem"
      fullHeight
    >
      {/* Scrollable content area */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          minHeight: 0,
          paddingTop: '0.75rem',
          paddingBottom: '2.5rem',
          paddingRight: '0.35rem',
          ...maskStyle,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {/* Side-by-Side Compact Groups (e.g. İnönü Üniversitesi & TUA) */}
          {compactGroups.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {compactGroups.map(([key, certs]) => (
                <div key={key} className="flex flex-col">
                  <GroupHeader variant="compact" certs={certs} />

                  <div className="grid grid-cols-1 gap-4 flex-1">
                    {certs.map((cert) => (
                      <CertificationCard key={cert.id} {...cert} onOpenPdf={setActivePdf} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Multi-item Groups (e.g. Anthropic) */}
          {multiGroups.map(([key, certs]) => (
            <div key={key}>
              <GroupHeader variant="wide" certs={certs} />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {certs.map((cert) => (
                  <CertificationCard key={cert.id} {...cert} onOpenPdf={setActivePdf} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PDF Certificate Modal */}
      {activePdf && (
        <PdfModal
          onClose={() => setActivePdf(null)}
          pdfUrl={activePdf.url}
          title={activePdf.title}
        />
      )}
    </PageLayout>
  );
}
