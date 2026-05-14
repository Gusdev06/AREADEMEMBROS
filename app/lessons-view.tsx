'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { signOut } from './login/actions';

type LessonType = 'links' | 'pdf' | 'video';

type Lesson = {
  id: string;
  number: string;
  metaLabel: string;
  titleHtml: string;
  desc: string;
  duration: string;
  type: LessonType;
  player?: string;
  pdfUrl?: string;
  /** Cartpanda product IDs that unlock this lesson. If undefined, lesson is free. */
  requiredProductIds?: string[];
  /** Cartpanda checkout URL shown in the "Desbloquear ahora" button when locked. */
  unlockUrl?: string;
};

const LESSONS: Lesson[] = [
  {
    id: '1',
    number: '01',
    metaLabel: 'Aula · Enlaces',
    titleHtml: 'Obtén tus <span class="marker">prompts</span>',
    desc: 'Accede a la plataforma GERAEW y al Notion con la biblioteca completa de los +300 prompts. Tu primer paso para empezar a crear.',
    duration: 'ENLACES',
    type: 'links',
  },
  {
    id: '2',
    number: '02',
    metaLabel: 'Aula · Tutorial + Bonus',
    titleHtml: 'Cómo <em>usar</em> los prompts <em>+ Bonus</em>',
    desc: 'Mira este video paso a paso y descubre cómo usar los +300 Prompts para empezar a crear tus propias influencers de IA hoy mismo. Incluye bonus exclusivos.',
    duration: '8 MIN',
    type: 'video',
    player: '69e9389488365845bd02f872',
  },
  {
    id: '4',
    number: '04',
    metaLabel: 'Aula · PDF',
    titleHtml: 'Guía de <em>monetización</em>',
    desc: 'Descubre cómo monetizar tu influencer de IA: estrategias completas para generar ingresos con tu personaje virtual.',
    duration: 'PDF',
    type: 'pdf',
    pdfUrl: '/GeraEW_Guia_Monetizacion_ES.pdf',
  },
  {
    id: '5',
    number: '05',
    metaLabel: 'Aula · +18',
    titleHtml: '+18 <em>IA sin censura</em>',
    desc: 'Acceso al bot de Telegram con contenido +18 sin censura. Únete al canal exclusivo para crear sin límites.',
    duration: '+18',
    type: 'video',
    player: '69f3a8959d331150eaf5a799',
  },
  {
    id: '3',
    number: '03',
    metaLabel: 'Aula · Guía',
    titleHtml: 'Guía de <em>consistencia</em> facial',
    desc: 'Aprende a mantener el MISMO rostro de tu influencer en el 100% de las imágenes. El secreto que separa el resultado amateur del profesional. Paso a paso con capturas de pantalla.',
    duration: 'GUÍA',
    type: 'video',
    player: '69ee9662e1dcfbd062a7b144',
    requiredProductIds: ['29554843'],
    unlockUrl: 'https://gustagoat.mycartpanda.com/checkout/210055093:1',
  },
  {
    id: '6',
    number: '06',
    metaLabel: 'Aula · Voces IA',
    titleHtml: 'Voces <em>naturales</em> con IA',
    desc: 'Método completo para generar voces ultra realistas con IA. Aprende a clonar, ajustar y aplicar voces naturales en tus contenidos.',
    duration: 'MÉTODO',
    type: 'video',
    player: '6a0516acd350624835c395f1',
    requiredProductIds: ['29554987'],
    unlockUrl: 'https://gustagoat.mycartpanda.com/checkout/210055163:1',
  },
];

function isLessonLocked(lesson: Lesson, purchasedProductIds: string[]): boolean {
  if (!lesson.requiredProductIds || lesson.requiredProductIds.length === 0) return false;
  return !lesson.requiredProductIds.some((id) => purchasedProductIds.includes(id));
}

const PROMPT_1 = `{ "subject": { "identity_reference": "uploaded face and body reference", "identity_accuracy": "100% same facial structure, hair, skin tone, body shape, outfit, accessories; do not alter identity", "pose_variations": [ { "name": "front-facing medium shot", "description": "upper to mid-body, facing camera directly, elegant and confident posture" }, { "name": "front-facing extreme close-up", "description": "focus on face and eyes, capturing expression and makeup details" }, { "name": "low-angle full-body shot", "description": "camera slightly below, looking upward, powerful stance emphasizing outfit and height" }, { "name": "high-angle shot", "description": "slightly above, looking down, soft editorial perspective" }, { "name": "side profile portrait", "description": "exact profile of face and hair, elegant posture, studio lighting highlights contours" }, { "name": "34 profile (three-quarter turn)", "description": "torso and face turned three-quarters, emphasizing silhouette and outfit details" }, { "name": "over-the-shoulder view", "description": "subject looks slightly away from camera, shoulder closest to camera in foreground" }, { "name": "Dutch tilt", "description": "slightly rotated camera angle for dynamic editorial feel, maintaining consistent pose" }, { "name": "mid-walk candid", "description": "natural motion captured, subtle step forward, relaxed arms, editorial energy" } ] }, "wardrobe": { "description": "maintain exact outfit, fabric, and accessories as in identity reference", "consistency": "all panels must match perfectly" }, "environment": { "setting": "studio environment", "background": "clean, minimal, neutral or light-grey cyclorama", "lighting": "soft professional studio lighting, subtle fill, flattering highlights" }, "camera": { "shot_type": "varies per panel as specified", "angle": "specified per panel (low, high, front, profile, Dutch tilt, mid-motion)", "depth_of_field": "shallow, subject in sharp focus, blurred background" }, "composition": { "grid": "3x3 contact sheet", "spacing": "consistent, balanced layout", "framing": "each panel fully showcases pose and outfit while keeping identity clear" }, "aesthetic": { "style": "editorial fashion photography", "mood": "cinematic, professional, high-end", "color_palette": "maintain wardrobe and skin tones as reference, neutral background" }, "render_quality": { "realism": "ultra-photorealistic", "resolution": "high (8K recommended)", "detail_focus": "fabric texture, skin, hair, accessories, lighting consistency across panels" }, "negative_prompts": [ "identity change", "distorted anatomy", "extra limbs", "blurred face", "motion artifacts", "low resolution", "inconsistent outfit or hair", "harsh shadows", "plastic skin", "busy background" ] }`;

const PROMPT_2 = `Create a professional character reference sheet based strictly on the uploaded reference image. Use a clean, neutral plain background and present the sheet as a technical model turnaround while matching the exact visual style of the reference (same realism level, rendering approach, texture, color treatment, and overall aesthetic). Arrange the composition into two horizontal rows. Top row: four full-body standing views placed side-by-side in this order: front view, left profile view (facing left), right profile view (facing right), back view. Bottom row: three highly detailed close-up portraits aligned beneath the full-body row in this order: front portrait, left profile portrait (facing left), right profile portrait (facing right). Maintain perfect identity consistency across every panel. Keep the subject in a relaxed A-pose and with consistent scale and alignment between views, accurate anatomy, and clear silhouette; ensure even spacing and clean panel separation, with uniform framing and consistent head height across the full-body lineup and consistent facial scale across the portraits. Lighting should be consistent across all panels (same direction, intensity, and softness), with natural, controlled shadows that preserve detail without dramatic mood shifts. Output a crisp, print-ready reference sheet look, sharp details.`;

const STORAGE_KEY = 'gustagoat_completed_v3';
const pad = (n: number) => String(n).padStart(2, '0');

const COUPONS = [
  { plan: 'Starter', planEm: false, discount: '−10%', meta: 'Plan inicial · ahorro mínimo', code: 'GUSTAGOAT10' },
  { plan: 'Basic', planEm: false, discount: '−10%', meta: 'Plan esencial', code: 'GUSTAGOAT10' },
  { plan: 'Creator', planEm: true, discount: '−15%', meta: 'Para creadores activos', code: 'GUSTAGOAT15' },
  { plan: 'Pro', planEm: true, discount: '−17%', meta: 'Profesional · recomendado', code: 'GUSTAGOAT17' },
  { plan: 'Advanced', planEm: true, discount: '−25%', meta: 'Avanzado · más popular', code: 'GUSTAGOAT25' },
  { plan: 'Studio', planEm: true, discount: '−30%', meta: 'Studio · máximo descuento', code: 'GUSTAGOAT30' },
];

function CopyButton({ value, className = 'copy-btn' }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={`${className}${copied ? ' copied' : ''}`}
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

function LinksStage() {
  return (
    <div className="links-stage">
      <div className="links-stage-head">
        <div className="ico">→</div>
        <div className="t">Tus enlaces oficiales</div>
        <div className="s">Haz clic para abrir en una pestaña nueva</div>
      </div>
      <div className="links-stage-grid">
        <a href="https://www.geraew.com.br/prompts" target="_blank" rel="noopener noreferrer" className="links-stage-card">
          <div className="num">i.</div>
          <div className="info">
            <div className="name">GERAEW <em>· Prompts</em></div>
            <div className="url">geraew.com.br/prompts</div>
          </div>
          <span className="arrow">→</span>
        </a>
        <a
          href="https://www.notion.so/Influencer-A-I-de-300-Prompts-e833592045d282c19be401cde84caf4a"
          target="_blank"
          rel="noopener noreferrer"
          className="links-stage-card"
        >
          <div className="num">ii.</div>
          <div className="info">
            <div className="name">+300 Prompts <em>· Notion</em></div>
            <div className="url">notion · biblioteca completa</div>
          </div>
          <span className="arrow">→</span>
        </a>
      </div>
    </div>
  );
}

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

function PdfStage({ url }: { url: string }) {
  return (
    <>
      <iframe className="pdf-viewer" src={`${url}#toolbar=1&view=FitH`} title="PDF" />
    </>
  );
}

function PromptBlock({
  label,
  sub,
  body,
  footLeft,
  footRight,
}: {
  label: string;
  sub: string;
  body: string;
  footLeft: string;
  footRight: string;
}) {
  return (
    <div className="prompt-block">
      <div className="prompt-head">
        <span className="prompt-label">{label}</span>
        <span className="prompt-sub">{sub}</span>
        <CopyButton value={body} className="prompt-copy" />
      </div>
      <pre className="prompt-body">{body}</pre>
      <div className="prompt-foot">
        <span>{footLeft}</span>
        <span>{footRight}</span>
      </div>
    </div>
  );
}

function Description({ id }: { id: string }) {
  switch (id) {
    case '1':
      return (
        <>
          <p>
            Aquí tienes los <strong>dos enlaces oficiales</strong> que necesitas para empezar: la plataforma <em>GERAEW</em> donde generarás
            tus influencers, y el <em>Notion</em> con los +300 prompts listos para copiar y pegar.
          </p>
          <p>Haz clic en cada enlace de arriba para abrirlo en una nueva pestaña. Guárdalos en tus favoritos — los usarás siempre.</p>
        </>
      );
    case '2':
      return (
        <>
          <p>
            En este video te mostramos, <strong>paso a paso</strong>, cómo <em>usar</em> los +300 prompts en Notion, ingresar a la plataforma{' '}
            <strong>GERAEW</strong> y aplicar tus cupones de descuento según el plan que elijas. Incluye <em>bonus exclusivos</em>.
          </p>
          <p>Sigue las instrucciones del video y en menos de 5 minutos estarás listo para crear tu primera influencer de IA.</p>
        </>
      );
    case '3':
      return (
        <>
          <p>
            Aprende a mantener el <strong>MISMO rostro</strong> de tu influencer en el <em>100%</em> de las imágenes. Este es el secreto que
            separa el resultado <strong>amateur</strong> del <strong>profesional</strong>.
          </p>
          <p>
            Abajo encontrarás los <strong>dos prompts</strong> usados en el video. Cópialos directamente y úsalos como base para tus
            generaciones.
          </p>
          <PromptBlock
            label="Prompt 01"
            sub="Hoja de variaciones · 9 poses"
            body={PROMPT_1}
            footLeft="JSON · Variation Sheet"
            footRight="Pega en GERAEW"
          />
          <PromptBlock
            label="Prompt 02"
            sub="Hoja de referencia del personaje"
            body={PROMPT_2}
            footLeft="Texto · Reference Sheet"
            footRight="Pega en GERAEW"
          />
        </>
      );
    case '4':
      return (
        <>
          <p>
            En esta guía descubrirás cómo <strong>monetizar</strong> tu influencer de IA. Estrategias completas, paso a paso, para
            transformar tu personaje virtual en una <em>fuente real de ingresos</em>.
          </p>
          <p>Lee el PDF completo arriba o descárgalo para consultar cuando quieras.</p>
        </>
      );
    case '5':
      return (
        <>
          <p>
            Accede al bot de <strong>Telegram</strong> con contenido <em>+18 sin censura</em>. Crea sin límites, sin filtros, sin
            restricciones.
          </p>
          <p>Haz click en el enlace de abajo para entrar al bot exclusivo:</p>
          <div className="prompt-block">
            <div className="prompt-head">
              <span className="prompt-label">Bot Telegram</span>
              <span className="prompt-sub">Acceso directo · +18</span>
              <a
                className="prompt-copy"
                href="https://t.me/ggnichohot_bot"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
              >
                Abrir ↗
              </a>
            </div>
            <pre className="prompt-body" style={{ maxHeight: 'none' }}>
              https://t.me/ggnichohot_bot
            </pre>
            <div className="prompt-foot">
              <span>Telegram · @ggnichohot_bot</span>
              <span>+18 · Sin censura</span>
            </div>
          </div>
        </>
      );
    case '6':
      return (
        <>
          <p>
            Descubre el <strong>método completo</strong> para generar <em>voces naturales</em> con IA. Aprende a clonar voces, ajustar
            entonación y aplicarlas en cualquier contenido — desde reels hasta podcasts.
          </p>
          <p>
            Mira el video paso a paso y replica el proceso. Abajo encontrarás las <strong>tres herramientas</strong> que necesitas:
          </p>
          <div className="prompt-block">
            <div className="prompt-head">
              <span className="prompt-label">Herramienta 01</span>
              <span className="prompt-sub">ElevenLabs · Generación de voz</span>
              <a
                className="prompt-copy"
                href="https://elevenlabs.io/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
              >
                Abrir ↗
              </a>
            </div>
            <pre className="prompt-body" style={{ maxHeight: 'none' }}>
              https://elevenlabs.io/
            </pre>
            <div className="prompt-foot">
              <span>Voces IA · clonación</span>
              <span>elevenlabs.io</span>
            </div>
          </div>
          <div className="prompt-block">
            <div className="prompt-head">
              <span className="prompt-label">Herramienta 02</span>
              <span className="prompt-sub">Convertio · Conversor de archivos</span>
              <a
                className="prompt-copy"
                href="https://convertio.co/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
              >
                Abrir ↗
              </a>
            </div>
            <pre className="prompt-body" style={{ maxHeight: 'none' }}>
              https://convertio.co/
            </pre>
            <div className="prompt-foot">
              <span>Conversión · audio/video</span>
              <span>convertio.co</span>
            </div>
          </div>
          <div className="prompt-block">
            <div className="prompt-head">
              <span className="prompt-label">Herramienta 03</span>
              <span className="prompt-sub">CapCut · Editor de video</span>
              <a
                className="prompt-copy"
                href="https://www.capcut.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
              >
                Abrir ↗
              </a>
            </div>
            <pre className="prompt-body" style={{ maxHeight: 'none' }}>
              https://www.capcut.com/
            </pre>
            <div className="prompt-foot">
              <span>Edición · video</span>
              <span>capcut.com</span>
            </div>
          </div>
        </>
      );
    default:
      return null;
  }
}

export default function LessonsView({
  userEmail,
  purchasedProductIds,
}: {
  userEmail: string;
  purchasedProductIds: string[];
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();
  const total = LESSONS.length;
  const current = LESSONS[currentIdx];
  const isLocked = isLessonLocked(current, purchasedProductIds);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setCompleted(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentIdx]);

  const toggleComplete = useCallback(() => {
    setCompleted((prev) => {
      const id = LESSONS[currentIdx].id;
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, [currentIdx]);

  const goToLesson = useCallback((idx: number) => {
    setCurrentIdx(idx);
    setSidebarOpen(false);
  }, []);

  const isCompleted = completed.includes(current.id);

  const player = useMemo(() => {
    if (isLocked) {
      const checkoutUrl = current.unlockUrl ?? 'https://gustagoat.mycartpanda.com';
      return (
        <div className="locked-stage">
          <div className="locked-ico">🔒</div>
          <div className="locked-title">Aula <em>bloqueada</em></div>
          <div className="locked-sub">Disponible solo con el <strong>orderbump</strong></div>
          <p className="locked-body">
            Esta aula es parte del paquete premium. Adquiere el orderbump correspondiente
            para desbloquear el contenido completo.
          </p>
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="locked-cta"
          >
            Desbloquear ahora →
          </a>
        </div>
      );
    }
    if (current.type === 'links') return <LinksStage />;
    if (current.type === 'pdf' && current.pdfUrl) return <PdfStage url={current.pdfUrl} />;
    if (current.type === 'video' && current.player) return <VturbPlayer key={current.player} playerId={current.player} />;
    return (
      <div className="soon-stage">
        <div className="soon">soon.</div>
        <div className="soon-sub">Próximamente disponible</div>
      </div>
    );
  }, [current, isLocked]);

  return (
    <>
      <div className="ambient a1" />
      <div className="ambient a2" />

      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">G</div>
          <div className="brand-name">
            gustagoat<em>.ia</em>
          </div>
        </div>

        <div className="topbar-center">
          <div className="progress-display">
            <span className="count">
              <strong>{pad(completed.length)}</strong> &nbsp;/&nbsp; <span>{pad(total)}</span>
            </span>
            <div className="film">
              {LESSONS.map((l, i) => (
                <div
                  key={l.id}
                  className={[
                    'film-cell',
                    completed.includes(l.id) ? 'done' : '',
                    i === currentIdx ? 'current' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <span className="user-email" title={userEmail}>{userEmail}</span>
          <button
            type="button"
            className="logout-btn"
            onClick={() => startSignOut(() => signOut())}
            disabled={signingOut}
          >
            {signingOut ? '…' : 'Salir'}
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-label="Menu"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            ≡
          </button>
        </div>
      </header>

      <div className="layout">
        <div
          className={`sidebar-overlay${sidebarOpen ? ' open' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />

        <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
          <div className="sidebar-section">
            <div className="sidebar-section-head">
              <span className="label">Capítulo</span>
              <span className="roman">i</span>
              <span className="count">{pad(total)} aulas</span>
            </div>

            {LESSONS.map((l, i) => {
              const locked = isLessonLocked(l, purchasedProductIds);
              const classes = [
                'lesson',
                i === currentIdx ? 'active' : '',
                completed.includes(l.id) ? 'completed' : '',
                locked ? 'locked' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <div
                  key={l.id}
                  className={classes}
                  onClick={() => goToLesson(i)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      goToLesson(i);
                    }
                  }}
                >
                  <div className="lesson-num">{l.number}</div>
                  <div className="lesson-body">
                    <div className="lesson-meta">
                      <span className="dot" />
                      <span>{l.metaLabel}</span>
                      {locked && <span className="lesson-lock">· 🔒</span>}
                    </div>
                    <div className="lesson-title" dangerouslySetInnerHTML={{ __html: l.titleHtml }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-head">
              <span className="label">Recursos</span>
              <span className="roman">ii</span>
              <span className="count">02</span>
            </div>

            <a href="https://www.geraew.com.br/" target="_blank" rel="noopener noreferrer" className="quick-link">
              <span className="arrow-mark">→</span>
              <span className="qname">
                <em>GERAEW</em>
              </span>
              <span className="qhost">.br</span>
            </a>

            <a
              href="https://www.notion.so/Influencer-A-I-de-300-Prompts-e833592045d282c19be401cde84caf4a"
              target="_blank"
              rel="noopener noreferrer"
              className="quick-link"
            >
              <span className="arrow-mark">→</span>
              <span className="qname">
                +300 <em>prompts</em>
              </span>
              <span className="qhost">notion</span>
            </a>
          </div>
        </aside>

        <main className="main">
          <div className="editorial-meta">
            <span className="label accent">Aula {pad(currentIdx + 1)}</span>
            <span className="divider" />
            <span className="label">{current.duration}</span>
            <span className="divider" />
            <span className="label">Curso · 300 Prompts</span>
            <span className="divider" />
            <span className="label">Idioma · ES</span>
          </div>

          <div className="lesson-hero" key={`hero-${current.id}`}>
            <h1 dangerouslySetInnerHTML={{ __html: current.titleHtml }} />
            <p>{current.desc}</p>
          </div>

          <div className="video-section" key={`video-${current.id}`}>
            <div className="video-frame">
              <span className="corner tl" />
              <span className="corner tr" />
              <span className="corner bl" />
              <span className="corner br" />
              <div className="video-inner">{player}</div>
            </div>
            <div className="video-strip">
              <span className="rec-dot">
                {current.type === 'links'
                  ? 'Enlaces oficiales'
                  : current.type === 'pdf'
                  ? 'Documento PDF'
                  : 'Video lección'}
              </span>
              <span>{current.metaLabel}</span>
              <span>{current.duration}</span>
            </div>
          </div>

          <div className="lesson-actions">
            <button
              type="button"
              className="action-btn"
              disabled={currentIdx === 0}
              onClick={() => goToLesson(currentIdx - 1)}
            >
              ← Anterior
            </button>
            <button
              type="button"
              className={`action-btn primary${isCompleted ? ' done' : ''}`}
              onClick={toggleComplete}
              disabled={isLocked}
            >
              <span>{isCompleted ? '●' : '○'}</span>
              <span>{isCompleted ? 'Completada' : isLocked ? 'Bloqueada' : 'Marcar completada'}</span>
            </button>
            <button
              type="button"
              className="action-btn"
              disabled={currentIdx === total - 1}
              onClick={() => goToLesson(currentIdx + 1)}
            >
              Siguiente →
            </button>
          </div>

          <div className="description-panel">
            <div className="panel-side">
              <div className="num">¶</div>
              <div className="label">Sobre esta aula</div>
              <h3>
                Descripción <em>&amp;</em> recursos
              </h3>
            </div>
            <div className="panel-body" key={`desc-${current.id}`}>
              {isLocked ? (
                <p>
                  El contenido y los recursos de esta aula se desbloquean cuando adquieres el{' '}
                  <em>orderbump</em>.
                </p>
              ) : (
                <Description id={current.id} />
              )}
            </div>
          </div>

          <section className="section">
            <div className="section-head">
              <div className="section-head-left">
                <div className="num">§</div>
                <div>
                  <div className="label" style={{ marginBottom: 10, color: 'var(--muted)' }}>
                    Sección 01
                  </div>
                  <h2>
                    Cupones de <em>descuento</em>
                  </h2>
                </div>
              </div>
              <p className="sub">
                Aplica el código correspondiente a tu plan en el momento del pago. Vigentes hasta nuevo aviso.
              </p>
            </div>

            <div className="coupons">
              {COUPONS.map((c, i) => (
                <div className="ticket" key={`${c.plan}-${i}`}>
                  <div className="ticket-head">
                    <div className="ticket-plan">{c.planEm ? <em>{c.plan}</em> : c.plan}</div>
                    <div className="ticket-discount">{c.discount}</div>
                  </div>
                  <div className="ticket-meta">{c.meta}</div>
                  <div className="ticket-code">
                    <span className="code">{c.code}</span>
                    <CopyButton value={c.code} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <div className="section-head-left">
                <div className="num">¶</div>
                <div>
                  <div className="label" style={{ marginBottom: 10, color: 'var(--muted)' }}>
                    Sección 02
                  </div>
                  <h2>
                    Enlaces <em>importantes</em>
                  </h2>
                </div>
              </div>
              <p className="sub">Tu llave de acceso a las herramientas y al banco de prompts.</p>
            </div>

            <div className="link-grid">
              <a href="https://www.geraew.com.br/" target="_blank" rel="noopener noreferrer" className="link-card">
                <div className="num">i.</div>
                <div className="info">
                  <div className="name">
                    Acceder a <em>GERAEW</em>
                  </div>
                  <div className="url">www.geraew.com.br</div>
                </div>
                <span className="arrow">→</span>
              </a>

              <a
                href="https://www.notion.so/Influencer-A-I-de-300-Prompts-e833592045d282c19be401cde84caf4a"
                target="_blank"
                rel="noopener noreferrer"
                className="link-card"
              >
                <div className="num">ii.</div>
                <div className="info">
                  <div className="name">
                    +300 Prompts <em>en Notion</em>
                  </div>
                  <div className="url">influencer a.i. — biblioteca</div>
                </div>
                <span className="arrow">→</span>
              </a>
            </div>
          </section>

          <footer className="colophon">
            <span className="gline">— gustagoat.ia</span>
            <span>
              <strong>© MMXXVI</strong> · Todos los derechos reservados
            </span>
            <span>Curso · vol. i · ed. español</span>
          </footer>
        </main>
      </div>
    </>
  );
}
