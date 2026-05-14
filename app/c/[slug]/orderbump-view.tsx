'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { OrderbumpLesson, ResourceBlock } from '../lib/data';

function VturbPlayer({ playerId }: { playerId: string }) {
  useEffect(() => {
    const src = `https://scripts.converteai.net/8961d838-aff2-4dce-9b39-e84022d332ce/players/${playerId}/v4/player.js`;
    if (document.querySelector(`script[src="${src}"]`)) return;
    const sc = document.createElement('script');
    sc.src = src;
    sc.async = true;
    document.head.appendChild(sc);
  }, [playerId]);

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <vturb-smartplayer
      {...({ id: `vid-${playerId}` } as any)}
      style={{ display: 'block', margin: '0 auto', width: '100%' }}
    />
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={`prompt-copy${copied ? ' copied' : ''}`}
      onClick={() => {
        navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      }}
    >
      {copied ? '✓ Copiado' : 'Copiar'}
    </button>
  );
}

function ResourceItem({ block }: { block: ResourceBlock }) {
  const isLink = block.kind === 'link';
  return (
    <div className="prompt-block">
      <div className="prompt-head">
        <span className="prompt-label">{block.label}</span>
        <span className="prompt-sub">{block.sub}</span>
        {isLink ? (
          <a
            className="prompt-copy"
            href={block.body}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            Abrir ↗
          </a>
        ) : (
          <CopyButton value={block.body} />
        )}
      </div>
      <pre className="prompt-body" style={isLink ? { maxHeight: 'none' } : undefined}>
        {block.body}
      </pre>
      <div className="prompt-foot">
        <span>{block.footLeft}</span>
        <span>{block.footRight}</span>
      </div>
    </div>
  );
}

export default function OrderbumpView({ lesson }: { lesson: OrderbumpLesson }) {
  return (
    <>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">G</div>
          <div className="brand-name">
            gustagoat<em>.ia</em>
          </div>
        </div>
        <div className="topbar-center" />
        <div className="topbar-right">
          <Link href="/" className="ob-back">← Área principal</Link>
        </div>
      </header>

      <main className="main ob-main">
        <div className="editorial-meta">
          <span className="label accent">Acceso exclusivo</span>
          <span className="divider" />
          <span className="label">{lesson.duration}</span>
          <span className="divider" />
          <span className="label">{lesson.metaLabel}</span>
        </div>

        <div className="lesson-hero">
          <h1 dangerouslySetInnerHTML={{ __html: lesson.titleHtml }} />
          <p>{lesson.desc}</p>
        </div>

        <div className="video-section">
          <div className="video-frame">
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />
            <div className="video-inner">
              <VturbPlayer key={lesson.player} playerId={lesson.player} />
            </div>
          </div>
          <div className="video-strip">
            <span className="rec-dot">Aula premium</span>
            <span>{lesson.metaLabel}</span>
            <span>{lesson.duration}</span>
          </div>
        </div>

        <div className="description-panel">
          <div className="panel-side">
            <div className="num">¶</div>
            <div className="label">Recursos</div>
            <h3>
              Material <em>&amp;</em> herramientas
            </h3>
          </div>
          <div className="panel-body">
            {lesson.resources.map((r, i) => (
              <ResourceItem key={i} block={r} />
            ))}
          </div>
        </div>

        <footer className="colophon">
          <span className="gline">— gustagoat.ia</span>
          <span>
            <strong>© MMXXVI</strong> · Todos los derechos reservados
          </span>
          <span>Acceso exclusivo · orderbump</span>
        </footer>
      </main>
    </>
  );
}
