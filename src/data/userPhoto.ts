/**
 * Real photo of the portfolio owner.
 *
 * Drop your photo into  src/assets/photo/  (niyas.jpg / .jpeg / .png / .webp)
 * and rebuild. It is picked up automatically — no code changes needed.
 * Until then a neutral placeholder is shown (never a fake/AI face).
 */
const bundled = import.meta.glob('../assets/photo/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export const BUNDLED_PHOTO: string | null = Object.values(bundled)[0] ?? null;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#0f172a"/></linearGradient></defs>
<rect width="400" height="500" fill="url(#g)"/>
<circle cx="200" cy="190" r="70" fill="#334155"/>
<path d="M60 460c0-90 60-140 140-140s140 50 140 140z" fill="#334155"/>
<text x="200" y="478" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#94a3b8">Add your photo</text>
</svg>`;

export const PLACEHOLDER_PORTRAIT = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export function isPlaceholderPortrait(url: string | undefined | null): boolean {
  return !url || url === PLACEHOLDER_PORTRAIT;
}

/**
 * Face calibration for the photo -> 3D head mapping (all fractions of the photo size).
 * Defaults are tuned to the formal studio portrait of Mohamed Niyas (front-facing).
 */
export const DEFAULT_FACE_CALIB = {
  cx: 0.499, // x of the midpoint between the eyes (fraction of photo width)
  eyeY: 0.228, // y of the eye line (fraction of photo height)
  eyeSpan: 0.1475, // distance between the two eye centres (fraction of photo width)
};
