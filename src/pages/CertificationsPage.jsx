import { useMemo, useState } from 'react';
import { FiAward } from 'react-icons/fi';
import PageLayout from '../components/layout/PageLayout';
import CertificationCard from '../components/certifications/CertificationCard';
import PdfModal from '../components/ui/PdfModal';
import certificationsData from '../data/certifications.json';
import { useTranslation } from '../hooks/translation';
import { useScrollMask } from '../hooks/useScrollMask';
import { THEME_COLORS } from '../theme';

const { accent } = THEME_COLORS;

// Bölüm başlığı: arka plan şeridi yok; kurum adı kendi yazımıyla, yanında sertifika sayısı
function GroupHeader({ certs }) {
  const { t, tData } = useTranslation();
  return (
    <div className="flex items-baseline justify-between gap-3 select-none" style={{ padding: '0 0.25rem', marginBottom: '0.75rem' }}>
      <h2 className="text-xl font-bold text-slate-100 m-0">
        {tData(certs[0].authority)}
      </h2>
      {certs.length > 1 && (
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: accent.light, whiteSpace: 'nowrap' }}>
          {t('certifications.countLabel', { n: certs.length })}
        </span>
      )}
    </div>
  );
}

export default function CertificationsPage() {
  const { t } = useTranslation();
  const scrollRef = useScrollMask('vertical', 24);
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
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {/* Side-by-Side Compact Groups (e.g. İnönü Üniversitesi & TUA) */}
          {compactGroups.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {compactGroups.map(([key, certs]) => (
                <div key={key} className="flex flex-col">
                  <GroupHeader certs={certs} />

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
              <GroupHeader certs={certs} />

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
