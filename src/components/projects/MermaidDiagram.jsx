import { useEffect, useId, useRef, useState } from 'react';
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

/* Akış şeması yönü otomatik: hem yatay (LR) hem dikey (TB) çizilir, kutuya en az boşluk
   bırakan seçilir. Yazı en az MIN_SCALE oranında küçülebilir; daha fazla küçülecekse diğer yön
   seçilir, o da sığmazsa yatay kaydırma açılır. */
const FLOW_HEADER = /^(\s*(?:%%.*\n\s*)*(?:flowchart|graph)\s+)(TD|TB|LR|RL|BT)\b/;
const DIRECTIONS = ['LR', 'TB'];
const MIN_SCALE = 0.72;
// Yatayda kenar uzunluğu genişliğe eklenir: aralıkları sıkılaştır.
const LR_INIT = '%%{init: {"flowchart": {"rankSpacing": 16, "nodeSpacing": 14, "padding": 8}}}%%\n';
const MAX_SCALE = 1.2;
// Hiçbir yön okunur sığmıyorsa: biraz daha küçült, yine sığmazsa kaydır.
const FALLBACK_MIN_SCALE = 0.65;

function svgSize(svg) {
  const m = svg.match(/viewBox="[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)"/);
  return m ? { w: parseFloat(m[1]), h: parseFloat(m[2]) } : null;
}

function pickLayout(variants, width) {
  const options = variants
    .filter((v) => v.size)
    .map((v) => {
      const scale = Math.min(MAX_SCALE, width / v.size.w);
      return { ...v, scale, fill: (v.size.w * scale) / width };
    });
  const readable = options.filter((o) => o.scale >= MIN_SCALE);
  if (readable.length) {
    // En çok alanı dolduran; eşitse yazısı büyük olan.
    return readable.sort((a, b) => b.fill - a.fill || b.scale - a.scale)[0];
  }
  const best = options.sort((a, b) => b.scale - a.scale)[0];
  return best && { ...best, scale: Math.max(best.scale, FALLBACK_MIN_SCALE) };
}

export default function MermaidDiagram({ code, label }) {
  const id = `mmd-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [result, setResult] = useState({ code: null, variants: [], failed: false });
  const [width, setWidth] = useState(0);
  const boxRef = useRef(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!code) return undefined;
    let cancelled = false;
    const sources = FLOW_HEADER.test(code)
      ? DIRECTIONS.map((dir) => ({ dir, src: (dir === 'LR' ? LR_INIT : '') + code.replace(FLOW_HEADER, `$1${dir}`) }))
      : [{ dir: null, src: code }];
    loadMermaid()
      .then(async (mermaid) => {
        const variants = [];
        // mermaid.render paylaşılan DOM kullanır: sırayla çiz.
        for (const { dir, src } of sources) {
          const { svg } = await mermaid.render(`${id}-${dir || 'x'}`, src);
          variants.push({ dir, svg, size: svgSize(svg) });
        }
        return variants;
      })
      .then((variants) => !cancelled && setResult({ code, variants, failed: false }))
      .catch(() => !cancelled && setResult({ code, variants: [], failed: true }));
    return () => {
      cancelled = true;
    };
  }, [code, id]);

  const ready = result.code === code && width > 0;
  const layout = ready ? pickLayout(result.variants, width) : null;
  const box = {
    padding: '1rem',
    borderRadius: '0.9rem',
    background: surface.white02,
    border: `1px solid ${surface.white05}`,
    overflowX: 'auto',
  };

  if (result.code === code && result.failed) {
    // Çizilemezse tanımın kendisi en azından okunabilir kalsın.
    return (
      <pre style={{ ...box, margin: 0, fontSize: '0.78rem', color: text.secondary, whiteSpace: 'pre-wrap' }}>{code}</pre>
    );
  }

  return (
    <figure role="img" aria-label={label} aria-busy={!layout} style={{ ...box, margin: 0 }}>
      <div ref={boxRef} style={{ width: '100%' }}>
        {layout ? (
          <div
            data-direction={layout.dir || undefined}
            style={{ width: `${Math.round(layout.size.w * layout.scale)}px`, margin: '0 auto' }}
            className="[&_svg]:block [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-none"
            dangerouslySetInnerHTML={{ __html: layout.svg }}
          />
        ) : (
          <div className="animate-pulse" style={{ height: '14rem', borderRadius: '0.6rem', background: surface.white04 }} />
        )}
      </div>
    </figure>
  );
}
