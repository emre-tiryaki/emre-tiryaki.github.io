import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FiX, FiDownload, FiMaximize2, FiMinimize2, FiExternalLink } from 'react-icons/fi';
import { useTranslation } from '../../hooks/translation';
import { useModalFocus } from '../../hooks/useModalFocus';
import { useBackToClose } from '../../hooks/useBackToClose';
import { THEME_COLORS } from '../../theme';

const { accent } = THEME_COLORS;

// Shared PDF viewer modal. Mount it only while open; unmounting closes it.
export default function PdfModal({ onClose, pdfUrl, title, downloadName, viewerTitle }) {
  const { t } = useTranslation();
  const [isMaximized, setIsMaximized] = useState(false);
  const panelRef = useRef(null);

  // Lock background scroll while mounted
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Focus into the dialog, trap Tab, close on Escape, restore focus on close
  useModalFocus(panelRef, onClose);
  useBackToClose(onClose);

  if (!pdfUrl) return null;

  const fileName = downloadName || (title ? `${title.replace(/[\s/\\?%*:|"<>]+/g, '_')}.pdf` : 'document.pdf');

  return createPortal(
    <div
      ref={panelRef}
      className="scrim fixed inset-0 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title || fileName}
      style={{
        // Mobil detay katmanının (z 60) ve navbar'ın üstünde
        zIndex: 1000,
        // p-2 sm:p-4 global reset tarafından ezildiği için inline; çentik/ana çubuk boşlukları dahil
        padding: 'max(0.5rem, env(safe-area-inset-top)) max(0.5rem, env(safe-area-inset-right)) max(0.5rem, env(safe-area-inset-bottom)) max(0.5rem, env(safe-area-inset-left))',
        background: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative flex flex-col rounded-2xl overflow-hidden transition-all duration-300 ${
          isMaximized
            ? 'w-[98vw] h-full sm:h-[95vh]'
            : 'w-full max-w-4xl h-full sm:h-[85vh]'
        }`}
        style={{
          background: '#0d0d0d',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 30px ${accent.a15}`,
        }}
      >
        {/* ── Modal Header ── */}
        <div
          className="flex items-center justify-between gap-2 sm:gap-4 border-b border-white/[0.08]"
          style={{
            padding: '0.625rem clamp(0.625rem, 3vw, 1rem)',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          {/* Left: Certificate Title */}
          <div className="flex items-center min-w-0 pr-2">
            <span className="text-xs sm:text-sm font-medium text-neutral-300 truncate">
              {title || fileName}
            </span>
          </div>

          {/* Right: Actions (Download, Maximize, Close) */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Download Button */}
            {/* Mobil tarayıcılar PDF'i iframe içinde göstermeyebilir: yeni sekmede açma yolu */}
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={t('common.openInNewTab')}
              title={t('common.openInNewTab')}
              className="flex items-center justify-center w-8 h-8 touch-target rounded-lg bg-white/[0.03] border border-white/[0.08] text-neutral-400 hover:text-neutral-100 hover:border-white/20 hover:bg-white/[0.08] transition-all duration-150 active:scale-95"
            >
              <FiExternalLink size={14} />
            </a>

            <a
              href={pdfUrl}
              download={fileName}
              aria-label={t('about.downloadCv')}
              className="group relative inline-flex items-center justify-center rounded-lg text-xs font-bold text-white transition-all duration-200 shadow-md hover:brightness-110 active:scale-95 cursor-pointer overflow-hidden h-8 touch-target"
              style={{
                padding: '0 clamp(12px, 3vw, 18px)',
                gap: '8px',
                background: accent.gradient,
                boxShadow: `0 4px 12px ${accent.borderSubtle}`,
              }}
            >
              <FiDownload size={13} className="shrink-0" />
              <span className="whitespace-nowrap hidden min-[400px]:inline">{t('about.downloadCv')}</span>
            </a>

            {/* Maximize / Restore Button */}
            <button
              type="button"
              onClick={() => setIsMaximized((prev) => !prev)}
              aria-label={isMaximized ? t('common.minimize') : t('common.maximize')}
              className="hidden sm:flex items-center justify-center w-8 h-8 touch-target rounded-lg bg-white/[0.03] border border-white/[0.08] text-neutral-400 hover:text-neutral-100 hover:border-white/20 hover:bg-white/[0.08] transition-all duration-150 active:scale-95"
            >
              {isMaximized ? <FiMinimize2 size={14} /> : <FiMaximize2 size={14} />}
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="flex items-center justify-center w-8 h-8 touch-target rounded-lg bg-white/[0.03] border border-white/[0.08] text-neutral-400 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/10 transition-all duration-150 active:scale-95"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>

        {/* ── Modal Body / PDF Viewer ── */}
        <div className="relative flex-1 w-full h-full bg-[#111111] overflow-auto">
          <iframe
            src={`${pdfUrl}#toolbar=1&navpanes=0`}
            title={viewerTitle || title || 'PDF Document Viewer'}
            className="w-full h-full border-none"
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
