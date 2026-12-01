import { useEffect, useId, useState } from 'react';
import { THEME_COLORS } from '../../theme';

/* projects.json → `diagram.code` alanındaki Mermaid tanımını SVG olarak çizer.
   mermaid (~büyük paket) yalnızca bu bileşen ekrana geldiğinde yüklenir. */

const { accent, text, surface, background, status } = THEME_COLORS;

let mermaidPromise = null;
function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        fontFamily: 'inherit',
        flowchart: { curve: 'basis', padding: 14, nodeSpacing: 30, rankSpacing: 38, htmlLabels: true },
        themeVariables: {
          darkMode: true,
          background: 'transparent',
          fontSize: '14px',
          primaryColor: background.tertiary,
          primaryTextColor: text.primary,
          primaryBorderColor: surface.white20,
          lineColor: text.secondary,
          secondaryColor: background.tertiary,
          tertiaryColor: background.secondary,
          edgeLabelBackground: background.secondary,
          clusterBkg: surface.white03,
        },
        themeCSS: `
          .edgeLabel, .edgeLabel p { color: ${text.secondary}; font-size: 12px; }
          .node.ok rect, .node.ok path, .node.ok polygon { fill: ${status.successBg}; stroke: ${status.successSoft}; }
          .node.warn rect, .node.warn path, .node.warn polygon { fill: rgba(234, 179, 8, 0.12); stroke: ${status.warningSoft}; }
          .node.fail rect, .node.fail path, .node.fail polygon { fill: ${status.dangerBg}; stroke: ${status.dangerLight}; }
          .node.key rect, .node.key path, .node.key polygon { fill: ${accent.a15}; stroke: ${accent.light}; stroke-width: 2px; }
        `,
      });
      return mermaid;
    });
  }
  return mermaidPromise;
}

export default function MermaidDiagram({ code, label }) {
  const id = `mmd-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [result, setResult] = useState({ code: null, svg: '', failed: false });

  useEffect(() => {
    if (!code) return undefined;
    let cancelled = false;
    loadMermaid()
      .then((mermaid) => mermaid.render(id, code))
      .then(({ svg }) => !cancelled && setResult({ code, svg, failed: false }))
      .catch(() => !cancelled && setResult({ code, svg: '', failed: true }));
    return () => {
      cancelled = true;
    };
  }, [code, id]);

  const ready = result.code === code;
  const box = {
    padding: '1rem',
    borderRadius: '0.9rem',
    background: surface.white02,
    border: `1px solid ${surface.white05}`,
    overflowX: 'auto',
  };

  if (ready && result.failed) {
    // Çizilemezse tanımın kendisi en azından okunabilir kalsın.
    return (
      <pre style={{ ...box, margin: 0, fontSize: '0.78rem', color: text.secondary, whiteSpace: 'pre-wrap' }}>{code}</pre>
    );
  }

  return (
    <figure
      role="img"
      aria-label={label}
      aria-busy={!ready}
      style={{ ...box, margin: 0, minHeight: ready ? undefined : '14rem', display: 'flex', justifyContent: 'center' }}
    >
      {ready ? (
        <div style={{ width: '100%', maxWidth: '34rem' }} className="[&_svg]:mx-auto [&_svg]:h-auto [&_svg]:w-full [&_svg]:min-w-[21rem]" dangerouslySetInnerHTML={{ __html: result.svg }} />
      ) : (
        <div className="animate-pulse" style={{ width: '100%', borderRadius: '0.6rem', background: surface.white04 }} />
      )}
    </figure>
  );
}
