export type OrderbumpLesson = {
  slug: string;
  metaLabel: string;
  duration: string;
  titleHtml: string;
  desc: string;
  player: string;
  /** Bloco principal com PROMPTs ou recursos. */
  resources: ResourceBlock[];
};

export type ResourceBlock = {
  label: string;
  sub: string;
  body: string;
  footLeft: string;
  footRight: string;
  /** Se 'link', body é uma URL, e o botão fica "Abrir ↗" em vez de "Copiar". */
  kind?: 'prompt' | 'link';
};

const PROMPT_1 = `{ "subject": { "identity_reference": "uploaded face and body reference", "identity_accuracy": "100% same facial structure, hair, skin tone, body shape, outfit, accessories; do not alter identity", "pose_variations": [ { "name": "front-facing medium shot", "description": "upper to mid-body, facing camera directly, elegant and confident posture" }, { "name": "front-facing extreme close-up", "description": "focus on face and eyes, capturing expression and makeup details" }, { "name": "low-angle full-body shot", "description": "camera slightly below, looking upward, powerful stance emphasizing outfit and height" }, { "name": "high-angle shot", "description": "slightly above, looking down, soft editorial perspective" }, { "name": "side profile portrait", "description": "exact profile of face and hair, elegant posture, studio lighting highlights contours" }, { "name": "34 profile (three-quarter turn)", "description": "torso and face turned three-quarters, emphasizing silhouette and outfit details" }, { "name": "over-the-shoulder view", "description": "subject looks slightly away from camera, shoulder closest to camera in foreground" }, { "name": "Dutch tilt", "description": "slightly rotated camera angle for dynamic editorial feel, maintaining consistent pose" }, { "name": "mid-walk candid", "description": "natural motion captured, subtle step forward, relaxed arms, editorial energy" } ] }, "wardrobe": { "description": "maintain exact outfit, fabric, and accessories as in identity reference", "consistency": "all panels must match perfectly" }, "environment": { "setting": "studio environment", "background": "clean, minimal, neutral or light-grey cyclorama", "lighting": "soft professional studio lighting, subtle fill, flattering highlights" }, "camera": { "shot_type": "varies per panel as specified", "angle": "specified per panel (low, high, front, profile, Dutch tilt, mid-motion)", "depth_of_field": "shallow, subject in sharp focus, blurred background" }, "composition": { "grid": "3x3 contact sheet", "spacing": "consistent, balanced layout", "framing": "each panel fully showcases pose and outfit while keeping identity clear" }, "aesthetic": { "style": "editorial fashion photography", "mood": "cinematic, professional, high-end", "color_palette": "maintain wardrobe and skin tones as reference, neutral background" }, "render_quality": { "realism": "ultra-photorealistic", "resolution": "high (8K recommended)", "detail_focus": "fabric texture, skin, hair, accessories, lighting consistency across panels" }, "negative_prompts": [ "identity change", "distorted anatomy", "extra limbs", "blurred face", "motion artifacts", "low resolution", "inconsistent outfit or hair", "harsh shadows", "plastic skin", "busy background" ] }`;

const PROMPT_2 = `Create a professional character reference sheet based strictly on the uploaded reference image. Use a clean, neutral plain background and present the sheet as a technical model turnaround while matching the exact visual style of the reference (same realism level, rendering approach, texture, color treatment, and overall aesthetic). Arrange the composition into two horizontal rows. Top row: four full-body standing views placed side-by-side in this order: front view, left profile view (facing left), right profile view (facing right), back view. Bottom row: three highly detailed close-up portraits aligned beneath the full-body row in this order: front portrait, left profile portrait (facing left), right profile portrait (facing right). Maintain perfect identity consistency across every panel. Keep the subject in a relaxed A-pose and with consistent scale and alignment between views, accurate anatomy, and clear silhouette; ensure even spacing and clean panel separation, with uniform framing and consistent head height across the full-body lineup and consistent facial scale across the portraits. Lighting should be consistent across all panels (same direction, intensity, and softness), with natural, controlled shadows that preserve detail without dramatic mood shifts. Output a crisp, print-ready reference sheet look, sharp details.`;

export const ORDERBUMPS: OrderbumpLesson[] = [
  {
    slug: 'consistencia-7Hk9pX2qNm4',
    metaLabel: 'Orderbump · Guía',
    duration: 'GUÍA',
    titleHtml: 'Guía de <em>consistencia</em> facial',
    desc: 'Aprende a mantener el MISMO rostro de tu influencer en el 100% de las imágenes. El secreto que separa el resultado amateur del profesional. Paso a paso con capturas de pantalla.',
    player: '69ee9662e1dcfbd062a7b144',
    resources: [
      {
        kind: 'prompt',
        label: 'Prompt 01',
        sub: 'Hoja de variaciones · 9 poses',
        body: PROMPT_1,
        footLeft: 'JSON · Variation Sheet',
        footRight: 'Pega en GERAEW',
      },
      {
        kind: 'prompt',
        label: 'Prompt 02',
        sub: 'Hoja de referencia del personaje',
        body: PROMPT_2,
        footLeft: 'Texto · Reference Sheet',
        footRight: 'Pega en GERAEW',
      },
    ],
  },
  {
    slug: 'voz-3Bn8wZpQrYt',
    metaLabel: 'Orderbump · Método',
    duration: 'MÉTODO',
    titleHtml: 'Voces <em>naturales</em> con IA',
    desc: 'Método completo para generar voces ultra realistas con IA. Aprende a clonar, ajustar y aplicar voces naturales en tus contenidos.',
    player: '6a0516acd350624835c395f1',
    resources: [
      {
        kind: 'link',
        label: 'Herramienta 01',
        sub: 'ElevenLabs · Generación de voz',
        body: 'https://elevenlabs.io/',
        footLeft: 'Voces IA · clonación',
        footRight: 'elevenlabs.io',
      },
      {
        kind: 'link',
        label: 'Herramienta 02',
        sub: 'Convertio · Conversor de archivos',
        body: 'https://convertio.co/',
        footLeft: 'Conversión · audio/video',
        footRight: 'convertio.co',
      },
      {
        kind: 'link',
        label: 'Herramienta 03',
        sub: 'CapCut · Editor de video',
        body: 'https://www.capcut.com/',
        footLeft: 'Edición · video',
        footRight: 'capcut.com',
      },
    ],
  },
];

export function findOrderbumpBySlug(slug: string): OrderbumpLesson | undefined {
  return ORDERBUMPS.find((o) => o.slug === slug);
}
