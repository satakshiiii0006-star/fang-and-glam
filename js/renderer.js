/* Monster Glam Studio — High-Craft Layered SVG Doll Renderer
 * Canonical coordinate system: viewBox="0 0 420 700", center X = 210
 * Supports Full Body & Close-Up Makeup Mirror view, 3 poses, 8 hairstyles,
 * full custom color tinting, blinking eyes, and crisp SVG-to-Canvas export.
 */

import { SWATCH_PALETTES } from './data.js';

function hexToRgb(hex) {
  const h = (hex || '#888888').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function shadeHex(hex, percent) {
  const { r, g, b } = hexToRgb(hex);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent);
  const nr = Math.round((t - r) * p + r);
  const ng = Math.round((t - g) * p + g);
  const nb = Math.round((t - b) * p + b);
  return `#${[nr, ng, nb].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}

function getSkin(skinId) {
  return SWATCH_PALETTES.skin.find((s) => s.id === skinId) || SWATCH_PALETTES.skin[0];
}

function renderDefs(state, uid) {
  const skin = getSkin(state.skinId);
  const skinHi = shadeHex(skin.hex, 0.28);
  const skinMid = skin.hex;
  const skinSh = skin.shade || shadeHex(skin.hex, -0.2);

  const hairHi = shadeHex(state.hairColor, 0.28);
  const hairSh = shadeHex(state.hairColor, -0.35);
  const streakHi = shadeHex(state.hairStreak, 0.3);

  const eyeL = state.eyeColor || '#e4589d';
  const eyeR = state.heterochromia ? (state.eyeColorRight || '#3de09b') : eyeL;
  const eyeLDark = shadeHex(eyeL, -0.45);
  const eyeRDark = shadeHex(eyeR, -0.45);
  const eyeLLight = shadeHex(eyeL, 0.42);
  const eyeRLight = shadeHex(eyeR, 0.42);

  const lipHi = shadeHex(state.lipColor, 0.32);
  const lipSh = shadeHex(state.lipColor, -0.38);

  const shadowHi = shadeHex(state.eyeshadowColor, 0.35);
  const shadowDark = shadeHex(state.eyeshadowColor, -0.4);

  const bottomBase = state.bottomColor || '#e63c8c';
  const bottomAcc = state.bottomAccent || '#1e1726';
  const topBase = state.topColor || '#e63c8c';
  const topAcc = state.topAccent || '#1e1726';
  const dressBase = state.dressColor || '#e63c8c';
  const dressAcc = state.dressAccent || '#1e1726';
  const accColor = state.accColor || '#e63c8c';

  return `
    <defs>
      <linearGradient id="${uid}-skin" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${skinSh}"/>
        <stop offset="28%" stop-color="${skinMid}"/>
        <stop offset="52%" stop-color="${skinHi}"/>
        <stop offset="76%" stop-color="${skinMid}"/>
        <stop offset="100%" stop-color="${skinSh}"/>
      </linearGradient>

      <radialGradient id="${uid}-face-grad" cx="50%" cy="38%" r="62%">
        <stop offset="0%" stop-color="${skinHi}"/>
        <stop offset="68%" stop-color="${skinMid}"/>
        <stop offset="100%" stop-color="${skinSh}"/>
      </radialGradient>

      <linearGradient id="${uid}-hair" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${hairHi}"/>
        <stop offset="45%" stop-color="${state.hairColor}"/>
        <stop offset="100%" stop-color="${hairSh}"/>
      </linearGradient>

      <linearGradient id="${uid}-streak" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${streakHi}"/>
        <stop offset="55%" stop-color="${state.hairStreak}"/>
        <stop offset="100%" stop-color="${shadeHex(state.hairStreak, -0.3)}"/>
      </linearGradient>

      <radialGradient id="${uid}-iris-l" cx="50%" cy="52%" r="55%">
        <stop offset="0%" stop-color="${eyeLLight}"/>
        <stop offset="52%" stop-color="${eyeL}"/>
        <stop offset="88%" stop-color="${eyeLDark}"/>
        <stop offset="100%" stop-color="#140c1a"/>
      </radialGradient>

      <radialGradient id="${uid}-iris-r" cx="50%" cy="52%" r="55%">
        <stop offset="0%" stop-color="${eyeRLight}"/>
        <stop offset="52%" stop-color="${eyeR}"/>
        <stop offset="88%" stop-color="${eyeRDark}"/>
        <stop offset="100%" stop-color="#140c1a"/>
      </radialGradient>

      <linearGradient id="${uid}-shadow-lid" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stop-color="${shadowDark}" stop-opacity="0.92"/>
        <stop offset="50%" stop-color="${state.eyeshadowColor}" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="${shadowHi}" stop-opacity="0.0"/>
      </linearGradient>

      <radialGradient id="${uid}-blush" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${state.blushColor}" stop-opacity="0.62"/>
        <stop offset="55%" stop-color="${state.blushColor}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${state.blushColor}" stop-opacity="0"/>
      </radialGradient>

      <linearGradient id="${uid}-lip" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${lipSh}"/>
        <stop offset="45%" stop-color="${state.lipColor}"/>
        <stop offset="85%" stop-color="${lipHi}"/>
        <stop offset="100%" stop-color="${lipSh}"/>
      </linearGradient>

      <linearGradient id="${uid}-top" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${shadeHex(topBase, 0.2)}"/>
        <stop offset="55%" stop-color="${topBase}"/>
        <stop offset="100%" stop-color="${shadeHex(topBase, -0.32)}"/>
      </linearGradient>

      <linearGradient id="${uid}-bottom" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${shadeHex(bottomBase, 0.2)}"/>
        <stop offset="55%" stop-color="${bottomBase}"/>
        <stop offset="100%" stop-color="${shadeHex(bottomBase, -0.32)}"/>
      </linearGradient>

      <linearGradient id="${uid}-dress" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${shadeHex(dressBase, 0.24)}"/>
        <stop offset="48%" stop-color="${dressBase}"/>
        <stop offset="100%" stop-color="${shadeHex(dressBase, -0.36)}"/>
      </linearGradient>

      <linearGradient id="${uid}-wing-bat" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${shadeHex(accColor, -0.55)}" stop-opacity="0.92"/>
        <stop offset="60%" stop-color="#1b1026" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="${accColor}" stop-opacity="0.65"/>
      </linearGradient>

      <linearGradient id="${uid}-wing-fairy" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffb3e6" stop-opacity="0.72"/>
        <stop offset="45%" stop-color="#87f7ff" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#d5b3ff" stop-opacity="0.58"/>
      </linearGradient>

      <linearGradient id="${uid}-metal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f7f9ff"/>
        <stop offset="45%" stop-color="#9ca6ba"/>
        <stop offset="100%" stop-color="#4e5668"/>
      </linearGradient>

      <linearGradient id="${uid}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff0a6"/>
        <stop offset="42%" stop-color="#e5b33d"/>
        <stop offset="100%" stop-color="#9c6814"/>
      </linearGradient>

      <linearGradient id="${uid}-aura" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="${accColor}" stop-opacity="0.28"/>
        <stop offset="55%" stop-color="${topBase}" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/>
      </linearGradient>

      <pattern id="${uid}-fishnet" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M 0 0 L 10 0 M 0 0 L 0 10" stroke="${state.tightsColor || '#1e1726'}" stroke-width="1.25" stroke-opacity="0.75"/>
      </pattern>

      <pattern id="${uid}-plaid" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(4)">
        <rect width="22" height="22" fill="${bottomBase}"/>
        <rect x="0" y="0" width="7" height="22" fill="${bottomAcc}" fill-opacity="0.58"/>
        <rect x="0" y="0" width="22" height="7" fill="${bottomAcc}" fill-opacity="0.58"/>
        <line x1="14" y1="0" x2="14" y2="22" stroke="#ffffff" stroke-opacity="0.48" stroke-width="1"/>
        <line x1="0" y1="14" x2="22" y2="14" stroke="#ffffff" stroke-opacity="0.48" stroke-width="1"/>
      </pattern>

      <pattern id="${uid}-web-pat" width="28" height="28" patternUnits="userSpaceOnUse">
        <path d="M14 0 L14 28 M0 14 L28 14 M4 4 L24 24 M24 4 L4 24" stroke="${state.tightsColor || '#1e1726'}" stroke-width="0.9" stroke-opacity="0.55"/>
        <circle cx="14" cy="14" r="6" fill="none" stroke="${state.tightsColor || '#1e1726'}" stroke-width="0.9" stroke-opacity="0.55"/>
        <circle cx="14" cy="14" r="12" fill="none" stroke="${state.tightsColor || '#1e1726'}" stroke-width="0.9" stroke-opacity="0.45"/>
      </pattern>

      <pattern id="${uid}-top-plaid" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="${topBase}"/>
        <rect x="0" y="0" width="5" height="16" fill="${topAcc}" fill-opacity="0.5"/>
        <rect x="0" y="0" width="16" height="5" fill="${topAcc}" fill-opacity="0.5"/>
      </pattern>

      <clipPath id="${uid}-eye-l">
        <path d="M 169 167 Q 184 152 200 165 Q 186 177 169 167 Z"/>
      </clipPath>
      <clipPath id="${uid}-eye-r">
        <path d="M 220 165 Q 236 152 251 167 Q 234 177 220 165 Z"/>
      </clipPath>
      <clipPath id="${uid}-face-clip">
        <path d="M 159 148 C 158 112 180 96 210 96 C 240 96 262 112 261 148 C 260 185 242 214 218 225 Q 210 229 202 225 C 178 214 160 185 159 148 Z"/>
      </clipPath>
      <clipPath id="${uid}-legs-clip">
        <path d="M 171 398 L 204 398 L 200 508 L 195 628 L 176 628 L 172 508 Z M 216 398 L 249 398 L 248 508 L 244 628 L 225 628 L 220 508 Z"/>
      </clipPath>

      <filter id="${uid}-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="4" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>

      <filter id="${uid}-shadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-color="#0d0514" flood-opacity="0.45"/>
      </filter>
    </defs>
  `;
}

function renderWings(state, uid) {
  const acc = state.accessories || [];
  let out = '';
  if (acc.includes('wings-bat')) {
    out += `
      <g class="doll-wings" filter="url(#${uid}-shadow)">
        <path d="M 192 290 C 138 232 62 206 28 242 C 54 252 62 274 52 298 C 80 288 94 300 96 326 C 118 308 134 316 144 338 C 162 324 180 326 196 340 Z"
              fill="url(#${uid}-wing-bat)" stroke="${state.accColor}" stroke-width="2"/>
        <path d="M 188 296 Q 118 258 56 260 M 186 306 Q 126 290 92 310 M 186 318 Q 146 314 134 328"
              fill="none" stroke="${state.accColor}" stroke-width="1.4" opacity="0.65"/>
        <path d="M 228 290 C 282 232 358 206 392 242 C 366 252 358 274 368 298 C 340 288 326 300 324 326 C 302 308 286 316 276 338 C 258 324 240 326 224 340 Z"
              fill="url(#${uid}-wing-bat)" stroke="${state.accColor}" stroke-width="2"/>
        <path d="M 232 296 Q 302 258 364 260 M 234 306 Q 294 290 328 310 M 234 318 Q 274 314 286 328"
              fill="none" stroke="${state.accColor}" stroke-width="1.4" opacity="0.65"/>
      </g>
    `;
  }
  if (acc.includes('wings-fairy')) {
    out += `
      <g class="doll-wings" opacity="0.92">
        <path d="M 196 296 C 122 198 32 204 38 268 C 44 318 118 334 196 324 Z" fill="url(#${uid}-wing-fairy)" stroke="#fff" stroke-width="1.5"/>
        <path d="M 196 326 C 122 332 68 380 86 426 C 108 456 172 414 198 352 Z" fill="url(#${uid}-wing-fairy)" stroke="#fff" stroke-width="1.4"/>
        <path d="M 224 296 C 298 198 388 204 382 268 C 376 318 302 334 224 324 Z" fill="url(#${uid}-wing-fairy)" stroke="#fff" stroke-width="1.5"/>
        <path d="M 224 326 C 298 332 352 380 334 426 C 312 456 248 414 222 352 Z" fill="url(#${uid}-wing-fairy)" stroke="#fff" stroke-width="1.4"/>
      </g>
    `;
  }
  return out;
}

function renderHairBack(state, uid) {
  const hFill = `url(#${uid}-hair)`;
  const sFill = `url(#${uid}-streak)`;
  const stroke = shadeHex(state.hairColor, -0.5);

  switch (state.hairId) {
    case 'pigtails':
      return `
        <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
          <path d="M 164 134 C 118 114 82 162 96 226 C 108 282 88 334 114 384 C 138 358 148 310 144 260 C 142 222 156 184 170 156 Z" fill="${hFill}"/>
          <path d="M 140 152 C 110 162 102 206 116 254 C 126 290 118 330 124 358 C 138 326 142 284 136 244 C 130 208 142 178 158 158 Z" fill="${sFill}" stroke="none"/>
          <path d="M 256 134 C 302 114 338 162 324 226 C 312 282 332 334 306 384 C 282 358 272 310 276 260 C 278 222 264 184 250 156 Z" fill="${hFill}"/>
          <path d="M 280 152 C 310 162 318 206 304 254 C 294 290 302 330 296 358 C 282 326 278 284 284 244 C 290 208 278 178 262 158 Z" fill="${sFill}" stroke="none"/>
          <path d="M 152 146 C 152 84 268 84 268 146 C 270 194 258 220 210 222 C 162 220 150 194 152 146 Z" fill="${hFill}"/>
        </g>
        <!-- Hair ties -->
        <ellipse cx="152" cy="144" rx="10" ry="7" transform="rotate(-25 152 144)" fill="${state.hairStreak}" stroke="${stroke}" stroke-width="1.2"/>
        <ellipse cx="268" cy="144" rx="10" ry="7" transform="rotate(25 268 144)" fill="${state.hairStreak}" stroke="${stroke}" stroke-width="1.2"/>
      `;
    case 'ponytail':
      return `
        <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
          <path d="M 218 96 C 276 74 336 122 334 210 C 332 282 352 346 312 414 C 304 362 292 318 284 274 C 276 226 274 176 238 124 Z" fill="${hFill}"/>
          <path d="M 244 106 C 292 104 322 152 318 228 C 314 288 324 336 308 386 C 302 338 294 294 290 246 C 284 188 270 138 238 116 Z" fill="${sFill}" stroke="none"/>
          <path d="M 150 148 C 148 80 272 80 270 148 L 266 210 L 154 210 Z" fill="${hFill}"/>
          <ellipse cx="222" cy="96" rx="18" ry="9" transform="rotate(-12 222 96)" fill="${state.hairStreak}" stroke="${stroke}" stroke-width="1.4"/>
        </g>
      `;
    case 'wolfcut':
      return `
        <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
          <path d="M 154 114 C 122 130 112 194 128 242 L 116 274 L 140 272 L 124 326 L 160 302 L 160 342 L 210 318 L 260 342 L 260 302 L 296 326 L 280 272 L 304 274 L 292 242 C 308 194 298 130 266 114 C 244 82 176 82 154 114 Z" fill="${hFill}"/>
          <path d="M 136 226 L 126 270 L 144 266 L 136 308 L 166 286 L 166 238 Z" fill="${sFill}" stroke="none" opacity="0.88"/>
          <path d="M 284 226 L 294 270 L 276 266 L 284 308 L 254 286 L 254 238 Z" fill="${sFill}" stroke="none" opacity="0.88"/>
        </g>
      `;
    case 'mermaid':
      return `
        <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
          <path d="M 156 106 C 118 128 118 188 126 234 C 110 274 124 316 116 364 C 108 408 124 446 144 470 C 166 444 254 444 276 470 C 296 446 312 408 304 364 C 296 316 310 274 294 234 C 302 188 302 128 264 106 C 238 80 182 80 156 106 Z" fill="${hFill}"/>
          <path d="M 122 332 C 138 358 128 408 148 456 C 164 432 176 420 176 346 Z" fill="${sFill}" stroke="none" opacity="0.9"/>
          <path d="M 298 332 C 282 358 292 408 272 456 C 256 432 244 420 244 346 Z" fill="${sFill}" stroke="none" opacity="0.9"/>
          <path d="M 134 238 Q 148 270 134 306 Q 148 342 136 376" fill="none" stroke="${shadeHex(state.hairColor, 0.28)}" stroke-width="3" opacity="0.4"/>
          <path d="M 286 238 Q 272 270 286 306 Q 272 342 284 376" fill="none" stroke="${shadeHex(state.hairColor, 0.28)}" stroke-width="3" opacity="0.4"/>
        </g>
      `;
    case 'royal-bob':
      return `
        <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
          <path d="M 146 138 C 142 84 278 84 274 138 L 284 236 C 276 244 260 246 210 244 C 160 246 144 244 136 236 Z" fill="${hFill}"/>
          <path d="M 142 198 L 138 234 L 154 238 L 158 198 Z" fill="${sFill}" stroke="none"/>
          <path d="M 278 198 L 282 234 L 266 238 L 262 198 Z" fill="${sFill}" stroke="none"/>
          <rect x="138" y="218" width="20" height="5" rx="2" fill="url(#${uid}-gold)" stroke="none"/>
          <rect x="262" y="218" width="20" height="5" rx="2" fill="url(#${uid}-gold)" stroke="none"/>
        </g>
      `;
    case 'space-buns':
      return `
        <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
          <circle cx="156" cy="98" r="28" fill="${hFill}"/>
          <circle cx="264" cy="98" r="28" fill="${hFill}"/>
          <path d="M 136 96 A 22 22 0 0 1 174 84" fill="none" stroke="${state.hairStreak}" stroke-width="6" stroke-linecap="round"/>
          <path d="M 284 96 A 22 22 0 0 0 246 84" fill="none" stroke="${state.hairStreak}" stroke-width="6" stroke-linecap="round"/>
          <path d="M 152 146 C 148 84 272 84 268 146 L 264 212 L 156 212 Z" fill="${hFill}"/>
          <path d="M 144 180 C 138 228 142 288 158 312 C 166 274 166 228 164 180 Z" fill="${sFill}" stroke="none"/>
          <path d="M 276 180 C 282 228 278 288 262 312 C 254 274 254 228 256 180 Z" fill="${sFill}" stroke="none"/>
        </g>
      `;
    case 'side-waves':
      return `
        <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
          <path d="M 154 114 C 134 152 138 210 150 250 C 142 290 150 326 162 346 L 266 364 C 296 340 318 286 306 232 C 322 184 300 120 264 102 C 234 78 182 80 154 114 Z" fill="${hFill}"/>
          <path d="M 262 128 C 296 154 298 206 286 248 C 298 288 288 326 266 356 C 272 318 276 282 268 242 C 276 196 272 160 254 134 Z" fill="${sFill}" stroke="none"/>
        </g>
      `;
    case 'spiky-updo':
      return `
        <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
          <path d="M 152 136 L 124 88 L 166 96 L 178 46 L 208 82 L 228 38 L 244 86 L 284 62 L 268 112 L 304 118 L 268 154 L 264 214 L 156 214 L 152 154 L 122 138 Z" fill="${hFill}"/>
          <path d="M 178 46 L 194 94 L 208 82 Z M 228 38 L 234 94 L 244 86 Z" fill="${sFill}" stroke="none"/>
        </g>
      `;
    default:
      return '';
  }
}

function renderHairFront(state, uid) {
  const hFill = `url(#${uid}-hair)`;
  const sFill = `url(#${uid}-streak)`;
  const stroke = shadeHex(state.hairColor, -0.5);
  const shine = shadeHex(state.hairColor, 0.45);

  let bangs = '';
  if (state.hairId === 'royal-bob') {
    bangs = `
      <path d="M 154 136 C 154 88 266 88 266 136 C 266 144 256 146 250 134 L 242 138 L 230 133 L 210 137 L 190 133 L 178 138 L 170 134 C 164 146 154 144 154 136 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.6"/>
      <path d="M 154 136 L 146 212 L 162 214 C 166 184 166 158 168 138 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.4"/>
      <path d="M 266 136 L 274 212 L 258 214 C 254 184 254 158 252 138 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.4"/>
      <path d="M 168 118 Q 210 106 252 118" fill="none" stroke="${shine}" stroke-width="5" stroke-linecap="round" opacity="0.45"/>
    `;
  } else if (state.hairId === 'pigtails' || state.hairId === 'space-buns') {
    bangs = `
      <path d="M 152 146 C 150 92 270 92 268 146 C 264 130 250 120 238 128 C 228 118 220 124 214 138 C 204 126 196 120 186 134 C 176 124 164 126 152 146 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.6"/>
      <path d="M 158 136 C 148 166 150 202 162 222 C 160 198 160 174 166 152 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.3"/>
      <path d="M 262 136 C 272 166 270 202 258 222 C 260 198 260 174 254 152 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.3"/>
      <path d="M 192 104 Q 204 114 212 134" fill="none" stroke="${sFill}" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
      <path d="M 172 114 Q 210 102 248 114" fill="none" stroke="${shine}" stroke-width="4" stroke-linecap="round" opacity="0.42"/>
    `;
  } else if (state.hairId === 'ponytail' || state.hairId === 'side-waves') {
    bangs = `
      <path d="M 153 150 C 150 92 268 88 268 148 C 254 122 232 108 198 118 C 178 124 164 136 153 150 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.6"/>
      <path d="M 186 106 C 218 102 248 116 266 144 C 256 140 248 134 236 126 C 216 114 198 114 186 106 Z" fill="${sFill}" stroke="none"/>
      <path d="M 156 142 C 152 172 154 202 168 224 C 164 196 164 170 168 146 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.3"/>
      <path d="M 174 116 Q 212 102 246 118" fill="none" stroke="${shine}" stroke-width="4" stroke-linecap="round" opacity="0.42"/>
    `;
  } else if (state.hairId === 'wolfcut' || state.hairId === 'spiky-updo') {
    bangs = `
      <path d="M 150 154 C 148 92 272 92 270 154 L 258 136 L 248 148 L 234 122 L 222 142 L 210 116 L 198 140 L 184 124 L 172 146 L 160 134 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M 210 116 L 222 142 L 234 122 Z" fill="${sFill}" stroke="none"/>
      <path d="M 154 148 L 146 218 L 166 202 L 168 158 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.4"/>
      <path d="M 266 148 L 274 218 L 254 202 L 252 158 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.4"/>
      <path d="M 176 110 Q 210 100 244 110" fill="none" stroke="${shine}" stroke-width="4" stroke-linecap="round" opacity="0.38"/>
    `;
  } else {
    // mermaid
    bangs = `
      <path d="M 152 148 C 150 90 270 90 268 148 C 254 120 226 110 210 124 C 194 110 166 120 152 148 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.6"/>
      <path d="M 156 140 C 144 176 146 218 162 246 C 166 212 164 178 168 148 Z" fill="${sFill}" stroke="${stroke}" stroke-width="1.2"/>
      <path d="M 264 140 C 276 176 274 218 258 246 C 254 212 256 178 252 148 Z" fill="${hFill}" stroke="${stroke}" stroke-width="1.2"/>
      <path d="M 172 114 Q 210 102 248 114" fill="none" stroke="${shine}" stroke-width="4.5" stroke-linecap="round" opacity="0.45"/>
    `;
  }
  return `<g class="doll-hair-front">${bangs}</g>`;
}

function renderEars(state, uid) {
  const skin = getSkin(state.skinId);
  const inner = shadeHex(skin.blush || '#e58cb0', 0.1);
  const stroke = shadeHex(skin.shade, -0.35);

  if (state.earType === 'wolf') {
    return `
      <g class="doll-ears">
        <path d="M 158 114 L 152 68 L 190 96 Z" fill="url(#${uid}-hair)" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M 162 108 L 158 78 L 182 98 Z" fill="${inner}" opacity="0.82"/>
        <path d="M 262 114 L 268 68 L 230 96 Z" fill="url(#${uid}-hair)" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M 258 108 L 262 78 L 238 98 Z" fill="${inner}" opacity="0.82"/>
        <ellipse cx="152" cy="172" rx="7" ry="12" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.3"/>
        <ellipse cx="268" cy="172" rx="7" ry="12" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.3"/>
      </g>
    `;
  }
  if (state.earType === 'vampire') {
    return `
      <g class="doll-ears">
        <path d="M 162 162 L 136 146 L 148 180 Q 156 186 164 182 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M 156 164 L 144 156 L 152 174 Z" fill="${inner}" opacity="0.55"/>
        <path d="M 258 162 L 284 146 L 272 180 Q 264 186 256 182 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M 264 164 L 276 156 L 268 174 Z" fill="${inner}" opacity="0.55"/>
      </g>
    `;
  }
  if (state.earType === 'fins') {
    return `
      <g class="doll-ears">
        <path d="M 160 158 C 142 142 128 152 132 164 C 122 170 128 182 140 180 C 136 190 148 196 162 184 Z" fill="${shadeHex(skin.hex, 0.22)}" fill-opacity="0.88" stroke="${shadeHex(skin.shade, -0.25)}" stroke-width="1.4"/>
        <path d="M 158 166 L 134 158 M 158 172 L 132 174 M 158 178 L 142 186" stroke="#ffffff" stroke-width="1" opacity="0.65"/>
        <path d="M 260 158 C 278 142 292 152 288 164 C 298 170 292 182 280 180 C 284 190 272 196 258 184 Z" fill="${shadeHex(skin.hex, 0.22)}" fill-opacity="0.88" stroke="${shadeHex(skin.shade, -0.25)}" stroke-width="1.4"/>
        <path d="M 262 166 L 286 158 M 262 172 L 288 174 M 262 178 L 278 186" stroke="#ffffff" stroke-width="1" opacity="0.65"/>
      </g>
    `;
  }
  // bolts or human
  const bolts = state.earType === 'bolts' ? `
    <g>
      <rect x="181" y="240" width="16" height="5" rx="1.5" fill="url(#${uid}-metal)" stroke="#232833" stroke-width="1"/>
      <rect x="176" y="236" width="6" height="13" rx="2" fill="url(#${uid}-metal)" stroke="#232833" stroke-width="1"/>
      <rect x="223" y="240" width="16" height="5" rx="1.5" fill="url(#${uid}-metal)" stroke="#232833" stroke-width="1"/>
      <rect x="238" y="236" width="6" height="13" rx="2" fill="url(#${uid}-metal)" stroke="#232833" stroke-width="1"/>
    </g>
  ` : '';
  return `
    <g class="doll-ears">
      <ellipse cx="155" cy="172" rx="7.5" ry="12.5" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.4"/>
      <ellipse cx="265" cy="172" rx="7.5" ry="12.5" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.4"/>
      ${bolts}
    </g>
  `;
}

function renderBody(state, uid) {
  const skin = getSkin(state.skinId);
  const stroke = shadeHex(skin.shade, -0.35);
  const nailColor = state.lipColor || '#e33b87';
  const hasGloves = (state.accessories || []).includes('gloves-mesh');

  const gloveOverlay = (side) => {
    if (!hasGloves) return '';
    if (side === 'left-classic') return `<path d="M 157 328 L 146 394 L 156 398 L 168 332 Z" fill="url(#${uid}-fishnet)" opacity="0.88"/>`;
    if (side === 'right-classic') return `<path d="M 263 328 L 274 394 L 264 398 L 252 332 Z" fill="url(#${uid}-fishnet)" opacity="0.88"/>`;
    return '';
  };

  let leftArm = '';
  let rightArm = '';

  if (state.pose === 'sassy') {
    leftArm = `
      <path d="M 168 265 C 142 292 132 328 148 352 C 156 364 170 368 184 366 L 184 354 C 170 356 162 350 156 340 C 148 322 156 296 176 276 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
      ${hasGloves ? `<path d="M 142 322 C 138 338 146 356 164 364 L 170 354 C 158 348 152 334 154 322 Z" fill="url(#${uid}-fishnet)" opacity="0.88"/>` : ''}
      <!-- Hand on hip -->
      <path d="M 180 355 C 189 354 195 362 190 369 C 184 374 174 371 174 364 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.2"/>
    `;
    rightArm = `
      <path d="M 252 265 C 266 296 274 342 280 398 L 268 400 C 262 346 254 306 244 276 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
      ${gloveOverlay('right-classic')}
      <path d="M 269 398 C 266 410 268 424 274 426 C 280 426 283 414 281 398 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.2"/>
      <circle cx="274" cy="424" r="1.8" fill="${nailColor}"/>
    `;
  } else if (state.pose === 'cute') {
    leftArm = `
      <path d="M 168 265 C 154 296 146 342 140 398 L 152 400 C 158 346 166 306 176 276 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
      ${gloveOverlay('left-classic')}
      <path d="M 151 398 C 154 410 152 424 146 426 C 140 426 137 414 139 398 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.2"/>
      <circle cx="146" cy="424" r="1.8" fill="${nailColor}"/>
    `;
    rightArm = `
      <path d="M 252 265 C 276 288 292 310 288 326 C 284 338 272 308 268 276 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M 284 322 C 292 300 288 268 282 246 L 270 250 C 276 274 278 298 272 318 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
      ${hasGloves ? `<path d="M 272 268 L 284 265 L 288 300 L 274 302 Z" fill="url(#${uid}-fishnet)" opacity="0.88"/>` : ''}
      <!-- Peace hand -->
      <path d="M 271 250 C 266 244 267 228 271 226 C 275 225 276 238 276 244 C 278 232 281 223 285 225 C 289 227 286 244 282 251 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="271" cy="227" r="1.6" fill="${nailColor}"/>
      <circle cx="284" cy="226" r="1.6" fill="${nailColor}"/>
    `;
  } else {
    leftArm = `
      <path d="M 168 265 C 154 296 146 342 140 398 L 152 400 C 158 346 166 306 176 276 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
      ${gloveOverlay('left-classic')}
      <path d="M 151 398 C 154 410 152 424 146 426 C 140 426 137 414 139 398 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.2"/>
      <circle cx="146" cy="424" r="1.8" fill="${nailColor}"/>
    `;
    rightArm = `
      <path d="M 252 265 C 266 296 274 342 280 398 L 268 400 C 262 346 254 306 244 276 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
      ${gloveOverlay('right-classic')}
      <path d="M 269 398 C 266 410 268 424 274 426 C 280 426 283 414 281 398 Z" fill="url(#${uid}-skin)" stroke="${stroke}" stroke-width="1.2"/>
      <circle cx="274" cy="424" r="1.8" fill="${nailColor}"/>
    `;
  }

  return `
    <g class="doll-body" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round">
      <!-- Legs -->
      <path d="M 171 396 C 166 440 168 484 176 516 C 174 552 175 596 178 634 L 194 634 C 197 596 202 552 198 516 C 206 480 207 438 205 398 Z" fill="url(#${uid}-skin)"/>
      <path d="M 249 396 C 254 440 252 484 244 516 C 246 552 245 596 242 634 L 226 634 C 223 596 218 552 222 516 C 214 480 213 438 215 398 Z" fill="url(#${uid}-skin)"/>
      <!-- Bare feet -->
      <path d="M 177 632 L 166 651 Q 178 656 196 652 L 194 632 Z" fill="url(#${uid}-skin)"/>
      <path d="M 243 632 L 254 651 Q 242 656 224 652 L 226 632 Z" fill="url(#${uid}-skin)"/>
      <!-- Subtle knee shading -->
      <ellipse cx="187" cy="513" rx="6" ry="3.5" fill="${skin.shade}" opacity="0.32" stroke="none"/>
      <ellipse cx="233" cy="513" rx="6" ry="3.5" fill="${skin.shade}" opacity="0.32" stroke="none"/>
      <!-- Neck -->
      <path d="M 197 220 L 223 220 L 223 258 L 197 258 Z" fill="url(#${uid}-skin)"/>
      <!-- Chin cast shadow on neck -->
      <path d="M 197 220 Q 210 238 223 220 L 223 230 Q 210 245 197 230 Z" fill="${skin.shade}" opacity="0.55" stroke="none"/>
      <!-- Torso -->
      <path d="M 197 252 Q 174 256 165 268 C 170 294 176 314 182 328 C 188 340 189 354 184 366 C 170 384 166 398 171 414 C 184 428 236 428 249 414 C 254 398 250 384 236 366 C 231 354 232 340 238 328 C 244 314 250 294 255 268 Q 246 256 223 252 Z" fill="url(#${uid}-skin)"/>
      <!-- Collarbone highlights -->
      <path d="M 184 266 Q 198 273 206 268 M 236 266 Q 222 273 214 268" fill="none" stroke="${skin.shade}" stroke-width="1.4" opacity="0.55" stroke-linecap="round"/>
      <!-- Cute navel -->
      <circle cx="210" cy="368" r="1.4" fill="${skin.shade}" opacity="0.6" stroke="none"/>
      <!-- Arms -->
      ${leftArm}
      ${rightArm}
    </g>
  `;
}

function renderTights(state, uid) {
  if (!state.tightsId || state.tightsId === 'none') return '';
  const c = state.tightsColor || '#1e1726';
  switch (state.tightsId) {
    case 'fishnet':
      return `<g clip-path="url(#${uid}-legs-clip)" opacity="0.9"><rect x="164" y="398" width="92" height="236" fill="url(#${uid}-fishnet)"/></g>`;
    case 'web-ripped':
      return `<g clip-path="url(#${uid}-legs-clip)" opacity="0.92"><rect x="164" y="398" width="92" height="236" fill="url(#${uid}-web-pat)"/></g>`;
    case 'sparkle':
      return `
        <g clip-path="url(#${uid}-legs-clip)">
          <rect x="164" y="398" width="92" height="236" fill="${c}" opacity="0.26"/>
          <circle cx="182" cy="466" r="2" fill="#fff" opacity="0.85"/>
          <circle cx="192" cy="524" r="1.6" fill="#fff" opacity="0.8"/>
          <circle cx="185" cy="580" r="2.2" fill="#fff" opacity="0.85"/>
          <circle cx="238" cy="472" r="2" fill="#fff" opacity="0.85"/>
          <circle cx="228" cy="542" r="1.8" fill="#fff" opacity="0.8"/>
          <circle cx="236" cy="596" r="2" fill="#fff" opacity="0.85"/>
        </g>
      `;
    case 'striped':
      return `
        <g clip-path="url(#${uid}-legs-clip)">
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) =>
            `<rect x="165" y="${498 + i * 14}" width="90" height="7" fill="${i % 2 === 0 ? c : '#ffffff'}" opacity="0.92"/>`
          ).join('')}
        </g>
      `;
    case 'lace-thigh':
      return `
        <g clip-path="url(#${uid}-legs-clip)">
          <rect x="164" y="486" width="92" height="148" fill="${c}" opacity="0.82"/>
          <rect x="164" y="482" width="92" height="8" fill="#ffffff" fill-opacity="0.35" stroke="${c}" stroke-width="1.5"/>
          <path d="M 168 486 Q 176 494 184 486 Q 192 494 200 486 M 220 486 Q 228 494 236 486 Q 244 494 252 486" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.7"/>
        </g>
      `;
    default:
      return '';
  }
}

function renderShoes(state, uid) {
  const c = state.shoeColor || '#1e1726';
  const a = state.shoeAccent || '#e63c8c';
  const hi = shadeHex(c, 0.25);
  const dark = shadeHex(c, -0.45);

  switch (state.shoeId) {
    case 'combat-boots':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 173 564 L 198 564 L 196 634 L 200 652 L 161 652 L 164 636 L 173 614 Z" fill="${c}"/>
          <path d="M 161 646 L 200 646 L 200 657 L 160 657 Z" fill="#120c18"/>
          <path d="M 179 572 L 192 578 M 192 572 L 179 578 M 179 588 L 192 594 M 192 588 L 179 594 M 179 604 L 192 610 M 192 604 L 179 610" stroke="${a}" stroke-width="2.2"/>
          <path d="M 247 564 L 222 564 L 224 634 L 220 652 L 259 652 L 256 636 L 247 614 Z" fill="${c}"/>
          <path d="M 259 646 L 220 646 L 220 657 L 260 657 Z" fill="#120c18"/>
          <path d="M 241 572 L 228 578 M 228 572 L 241 578 M 241 588 L 228 594 M 228 588 L 241 594 M 241 604 L 228 610 M 228 604 L 241 610" stroke="${a}" stroke-width="2.2"/>
        </g>
      `;
    case 'knee-boots':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 171 504 L 202 504 L 196 632 L 199 654 L 160 654 L 165 634 Z" fill="${c}"/>
          <path d="M 160 648 L 199 648 L 199 658 L 160 658 Z" fill="${a}"/>
          <line x1="186" y1="510" x2="186" y2="634" stroke="${a}" stroke-width="2" stroke-dasharray="4 4"/>
          <path d="M 249 504 L 218 504 L 224 632 L 221 654 L 260 654 L 255 634 Z" fill="${c}"/>
          <path d="M 260 648 L 221 648 L 221 658 L 260 658 Z" fill="${a}"/>
          <line x1="234" y1="510" x2="234" y2="634" stroke="${a}" stroke-width="2" stroke-dasharray="4 4"/>
        </g>
      `;
    case 'sneakers':
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 174 612 L 196 612 L 198 644 L 160 648 L 164 628 Z" fill="${c}"/>
          <rect x="159" y="644" width="40" height="12" rx="4" fill="#f7f7fb"/>
          <rect x="159" y="649" width="40" height="4" fill="${a}"/>
          <path d="M 246 612 L 224 612 L 222 644 L 260 648 L 256 628 Z" fill="${c}"/>
          <rect x="221" y="644" width="40" height="12" rx="4" fill="#f7f7fb"/>
          <rect x="221" y="649" width="40" height="4" fill="${a}"/>
        </g>
      `;
    case 'strappy-heels':
      return `
        <g stroke="${dark}" stroke-width="1.4" stroke-linejoin="round">
          <path d="M 164 646 L 198 646 L 196 656 L 162 654 Z" fill="${c}"/>
          <rect x="174" y="618" width="21" height="4" rx="2" fill="${a}"/>
          <rect x="172" y="628" width="22" height="4" rx="2" fill="${c}"/>
          <rect x="167" y="638" width="26" height="4" rx="2" fill="${a}"/>
          <path d="M 256 646 L 222 646 L 224 656 L 258 654 Z" fill="${c}"/>
          <rect x="225" y="618" width="21" height="4" rx="2" fill="${a}"/>
          <rect x="226" y="628" width="22" height="4" rx="2" fill="${c}"/>
          <rect x="227" y="638" width="26" height="4" rx="2" fill="${a}"/>
        </g>
      `;
    case 'wrap-wedges':
      return `
        <g stroke="${dark}" stroke-width="1.4" stroke-linejoin="round">
          <path d="M 162 644 L 199 638 L 199 658 L 161 655 Z" fill="url(#${uid}-gold)"/>
          <path d="M 175 606 L 196 612 M 196 618 L 174 624 M 174 632 L 195 638" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
          <path d="M 258 644 L 221 638 L 221 658 L 259 655 Z" fill="url(#${uid}-gold)"/>
          <path d="M 245 606 L 224 612 M 224 618 L 246 624 M 246 632 L 225 638" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
        </g>
      `;
    case 'mary-janes':
    default:
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 162 642 Q 178 634 198 640 L 199 654 Q 178 660 160 654 Z" fill="${c}"/>
          <rect x="160" y="649" width="39" height="8" rx="3" fill="${a}"/>
          <rect x="174" y="624" width="21" height="5" rx="2" fill="${c}"/>
          <circle cx="184" cy="626" r="2.2" fill="${a}"/>
          <path d="M 168 642 Q 176 637 184 640" fill="none" stroke="${hi}" stroke-width="2" opacity="0.55"/>
          <path d="M 258 642 Q 242 634 222 640 L 221 654 Q 242 660 260 654 Z" fill="${c}"/>
          <rect x="221" y="649" width="39" height="8" rx="3" fill="${a}"/>
          <rect x="225" y="624" width="21" height="5" rx="2" fill="${c}"/>
          <circle cx="236" cy="626" r="2.2" fill="${a}"/>
          <path d="M 252 642 Q 244 637 236 640" fill="none" stroke="${hi}" stroke-width="2" opacity="0.55"/>
        </g>
      `;
  }
}

function renderBottom(state, uid) {
  const c = state.bottomColor || '#e63c8c';
  const a = state.bottomAccent || '#1e1726';
  const dark = shadeHex(c, -0.45);
  const grad = `url(#${uid}-bottom)`;

  switch (state.bottomId) {
    case 'plaid-skirt':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 183 356 L 237 356 L 266 446 Q 210 462 154 446 Z" fill="url(#${uid}-plaid)"/>
          <path d="M 180 354 L 240 354 L 242 368 L 178 368 Z" fill="${a}"/>
          <rect x="203" y="355" width="14" height="12" rx="2" fill="url(#${uid}-metal)"/>
          <path d="M 196 362 L 184 448 M 210 362 L 210 452 M 224 362 L 236 448" stroke="${dark}" stroke-width="1.4" opacity="0.55"/>
          <path d="M 180 368 Q 190 398 206 368" fill="none" stroke="url(#${uid}-metal)" stroke-width="1.8" stroke-dasharray="3 2"/>
        </g>
      `;
    case 'pleated-mini':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 183 356 L 237 356 L 262 438 L 158 438 Z" fill="${grad}"/>
          <path d="M 160 426 Q 210 434 260 426 L 262 434 Q 210 442 158 434 Z" fill="${a}" stroke="none"/>
          <path d="M 161 418 Q 210 426 259 418" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.72"/>
          <path d="M 194 358 L 178 438 M 204 358 L 194 438 M 216 358 L 226 438 M 226 358 L 242 438" stroke="${dark}" stroke-width="1.3" opacity="0.5"/>
          <rect x="180" y="354" width="60" height="12" rx="2" fill="${a}"/>
        </g>
      `;
    case 'vinyl-pants':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 182 356 L 238 356 C 254 396 258 424 252 464 L 246 626 L 221 626 L 210 436 L 199 626 L 174 626 L 168 464 C 162 424 166 396 182 356 Z" fill="${grad}"/>
          <!-- Gloss highlights -->
          <path d="M 180 416 C 176 472 180 546 182 608" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.28"/>
          <path d="M 240 416 C 244 472 240 546 238 608" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.28"/>
          <rect x="180" y="354" width="60" height="13" rx="2" fill="${a}"/>
          <circle cx="210" cy="360.5" r="5" fill="url(#${uid}-gold)"/>
        </g>
      `;
    case 'ruffle-mini':
      return `
        <g stroke="${dark}" stroke-width="1.4" stroke-linejoin="round">
          <path d="M 176 394 Q 160 444 148 456 Q 178 468 210 458 Q 242 468 272 456 Q 260 444 244 394 Z" fill="${a}"/>
          <path d="M 179 374 Q 162 418 152 430 Q 180 442 210 434 Q 240 442 268 430 Q 258 418 241 374 Z" fill="${grad}"/>
          <path d="M 182 356 Q 166 392 158 402 Q 182 414 210 406 Q 238 414 262 402 Q 254 392 238 356 Z" fill="${a}"/>
          <rect x="182" y="352" width="56" height="10" rx="4" fill="${grad}"/>
        </g>
      `;
    case 'slit-skirt':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 182 356 L 238 356 C 254 392 262 466 266 566 L 230 572 L 222 444 L 200 576 L 154 568 C 158 466 166 392 182 356 Z" fill="${grad}"/>
          <path d="M 222 444 L 230 572" stroke="url(#${uid}-gold)" stroke-width="3"/>
          <path d="M 180 354 L 240 354 L 244 370 L 176 370 Z" fill="url(#${uid}-gold)"/>
          <path d="M 180 400 Q 210 408 240 400" fill="none" stroke="${a}" stroke-width="2" opacity="0.65"/>
        </g>
      `;
    case 'web-shorts':
    default:
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 182 356 L 238 356 C 250 382 254 410 248 438 L 218 436 L 210 412 L 202 436 L 172 438 C 166 410 170 382 182 356 Z" fill="${grad}"/>
          <rect x="180" y="354" width="60" height="12" rx="2" fill="${a}"/>
          <circle cx="188" cy="360" r="2.2" fill="#e5e8f0"/><circle cx="202" cy="360" r="2.2" fill="#e5e8f0"/>
          <circle cx="218" cy="360" r="2.2" fill="#e5e8f0"/><circle cx="232" cy="360" r="2.2" fill="#e5e8f0"/>
          <rect x="171" y="431" width="32" height="6" rx="2" fill="${a}"/>
          <rect x="217" y="431" width="32" height="6" rx="2" fill="${a}"/>
        </g>
      `;
  }
}

function renderTop(state, uid) {
  const c = state.topColor || '#e63c8c';
  const a = state.topAccent || '#1e1726';
  const dark = shadeHex(c, -0.45);
  const grad = `url(#${uid}-top)`;

  switch (state.topId) {
    case 'corset':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 178 292 Q 194 300 210 294 Q 226 300 242 292 L 235 358 Q 210 368 185 358 Z" fill="url(#${uid}-top-plaid)"/>
          <path d="M 178 292 Q 194 300 210 294 Q 226 300 242 292" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
          <!-- Sweetheart straps -->
          <path d="M 184 294 L 182 260 M 236 294 L 238 260" stroke="${a}" stroke-width="3.5"/>
          <!-- Corset lacing -->
          <path d="M 203 302 L 217 312 M 217 302 L 203 312 M 203 316 L 217 326 M 217 316 L 203 326 M 203 330 L 217 340 M 217 330 L 203 340" stroke="${a}" stroke-width="2"/>
          <path d="M 204 298 Q 210 290 216 298" fill="none" stroke="${a}" stroke-width="2"/>
        </g>
      `;
    case 'varsity':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 164 265 L 186 254 L 210 264 L 234 254 L 256 265 L 244 334 L 235 358 L 185 358 L 176 334 Z" fill="${grad}"/>
          <!-- Contrast sleeves -->
          <path d="M 164 265 L 180 260 L 182 322 L 154 316 Z" fill="${a}"/>
          <path d="M 256 265 L 240 260 L 238 322 L 266 316 Z" fill="${a}"/>
          <!-- Snap front -->
          <line x1="210" y1="264" x2="210" y2="358" stroke="#ffffff" stroke-width="3.5"/>
          <rect x="184" y="348" width="52" height="10" rx="2" fill="${a}"/>
          <line x1="186" y1="353" x2="234" y2="353" stroke="#ffffff" stroke-width="1.8"/>
          <!-- Crest -->
          <path d="M 192 292 L 202 292 L 198 302 L 204 302 L 192 316 L 195 305 L 189 305 Z" fill="${a}" stroke="#fff" stroke-width="0.9"/>
        </g>
      `;
    case 'biker':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 168 263 L 188 254 L 210 278 L 232 254 L 252 263 L 240 344 L 180 344 Z" fill="${grad}"/>
          <!-- Lapels -->
          <path d="M 188 254 L 204 282 L 186 296 L 176 270 Z" fill="${a}"/>
          <path d="M 232 254 L 216 282 L 234 296 L 244 270 Z" fill="${a}"/>
          <!-- Diagonal zipper -->
          <line x1="226" y1="286" x2="196" y2="342" stroke="url(#${uid}-metal)" stroke-width="3.5"/>
          <rect x="180" y="336" width="60" height="8" fill="${a}"/>
        </g>
      `;
    case 'mesh-tank':
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 180 264 L 192 260 L 210 282 L 228 260 L 240 264 L 234 342 L 186 342 Z" fill="${grad}"/>
          <path d="M 180 264 L 192 260 L 210 282 L 228 260 L 240 264 L 242 292 L 178 292 Z" fill="url(#${uid}-fishnet)" opacity="0.55" stroke="none"/>
          <path d="M 182 296 Q 210 308 238 296" fill="none" stroke="${a}" stroke-width="4"/>
          <path d="M 186 322 Q 210 332 234 322" fill="none" stroke="${a}" stroke-width="3"/>
        </g>
      `;
    case 'egyptian-halter':
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 192 258 L 228 258 L 242 308 L 232 344 Q 210 356 188 344 L 178 308 Z" fill="${grad}"/>
          <path d="M 184 294 L 236 294 L 232 310 L 188 310 Z" fill="${a}"/>
          <path d="M 188 326 L 232 326 L 230 336 L 190 336 Z" fill="url(#${uid}-gold)"/>
          <polygon points="210,272 220,286 210,298 200,286" fill="${a}" stroke="url(#${uid}-gold)" stroke-width="2"/>
        </g>
      `;
    case 'velvet-off':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 156 276 Q 178 268 192 282 Q 210 296 228 282 Q 242 268 264 276 L 260 308 L 240 302 L 234 358 Q 210 368 186 358 L 180 302 L 160 308 Z" fill="${grad}"/>
          <path d="M 164 278 Q 210 298 256 278" fill="none" stroke="${a}" stroke-width="5"/>
          <path d="M 210 296 L 216 306 L 210 316 L 204 306 Z" fill="${a}" stroke="#fff" stroke-width="1"/>
        </g>
      `;
    case 'ruffle-blouse':
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 168 264 L 194 256 L 226 256 L 252 264 L 244 334 L 236 362 L 184 362 L 176 334 Z" fill="${grad}"/>
          <path d="M 178 264 Q 194 294 210 278 Q 226 294 242 264" fill="#ffffff" fill-opacity="0.88" stroke="${a}" stroke-width="1.5"/>
          <path d="M 210 282 L 198 308 M 210 282 L 222 308" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="210" cy="282" r="5" fill="${a}"/>
        </g>
      `;
    case 'fishnet-crop':
    default:
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 164 266 L 190 256 L 230 256 L 256 266 L 264 306 L 242 310 L 236 336 Q 210 344 184 336 L 178 310 L 156 306 Z" fill="${grad}"/>
          <path d="M 160 284 L 180 288 M 260 284 L 240 288" stroke="${a}" stroke-width="4"/>
          <path d="M 192 294 Q 210 284 228 294 Q 218 316 210 322 Q 202 316 192 294 Z" fill="${a}" stroke="#fff" stroke-width="1.1"/>
        </g>
      `;
  }
}

function renderDress(state, uid) {
  const c = state.dressColor || '#e63c8c';
  const a = state.dressAccent || '#1e1726';
  const dark = shadeHex(c, -0.45);
  const grad = `url(#${uid}-dress)`;

  switch (state.dressId) {
    case 'vamp-gown':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <!-- Flowing high-low outer skirt -->
          <path d="M 184 354 C 148 408 112 528 98 638 Q 148 618 176 530 Q 210 478 244 530 Q 272 618 322 638 C 308 528 272 408 236 354 Z" fill="${a}"/>
          <path d="M 184 354 C 154 404 134 468 128 524 Q 168 486 210 510 Q 252 486 292 524 C 286 468 266 404 236 354 Z" fill="${grad}"/>
          <!-- Sweetheart bodice -->
          <path d="M 178 292 Q 194 298 210 292 Q 226 298 242 292 L 236 356 L 184 356 Z" fill="${grad}"/>
          <path d="M 184 350 L 236 350 L 238 362 L 182 362 Z" fill="${a}"/>
          <!-- Bow -->
          <path d="M 210 356 L 194 346 L 194 366 Z M 210 356 L 226 346 L 226 366 Z" fill="${a}" stroke="#fff" stroke-width="0.9"/>
          <circle cx="210" cy="356" r="4.5" fill="${c}" stroke="#fff" stroke-width="1"/>
          <!-- Sparkles -->
          <circle cx="152" cy="466" r="2.2" fill="#fff" opacity="0.8"/><circle cx="268" cy="472" r="2.2" fill="#fff" opacity="0.8"/>
          <circle cx="182" cy="436" r="1.8" fill="#fff" opacity="0.75"/><circle cx="238" cy="442" r="1.8" fill="#fff" opacity="0.75"/>
        </g>
      `;
    case 'electric-mini':
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 178 268 L 242 276 L 238 352 L 266 436 L 222 448 L 210 422 L 186 452 L 154 428 L 182 352 Z" fill="${grad}"/>
          <path d="M 206 276 L 224 316 L 208 322 L 228 386 L 194 340 L 210 334 Z" fill="${a}" stroke="#ffffff" stroke-width="1.2"/>
          <rect x="180" y="346" width="60" height="10" rx="2" fill="url(#${uid}-metal)"/>
        </g>
      `;
    case 'wolf-fringe':
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 182 268 L 238 268 L 236 356 L 260 442 L 248 424 L 238 456 L 226 428 L 216 458 L 204 428 L 192 456 L 182 426 L 168 452 L 160 424 L 184 356 Z" fill="${grad}"/>
          <path d="M 182 350 L 238 350 L 242 364 L 178 364 Z" fill="${a}"/>
          <path d="M 210 350 A 8 8 0 1 0 218 362 A 6 6 0 1 1 210 350 Z" fill="url(#${uid}-gold)" stroke="none"/>
        </g>
      `;
    case 'jelly-gown':
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 182 288 Q 210 278 238 288 L 236 354 C 266 420 278 518 288 618 Q 264 646 244 614 Q 210 652 176 614 Q 156 646 132 618 C 142 518 154 420 184 354 Z" fill="${grad}" fill-opacity="0.92"/>
          <path d="M 150 564 Q 180 598 210 564 Q 240 598 270 564 L 284 616 Q 244 644 210 608 Q 176 644 136 616 Z" fill="${a}" fill-opacity="0.72"/>
          <path d="M 182 352 Q 210 364 238 352" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="4 4"/>
        </g>
      `;
    case 'mummy-couture':
      return `
        <g stroke="${dark}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M 184 268 L 236 268 L 244 338 L 254 470 L 222 478 L 210 428 L 198 478 L 166 470 L 176 338 Z" fill="${grad}"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) =>
            `<path d="M ${176 + (i % 2) * 3} ${292 + i * 20} Q 210 ${302 + i * 18} ${244 - (i % 2) * 3} ${290 + i * 20}" fill="none" stroke="${a}" stroke-width="6" opacity="0.88"/>`
          ).join('')}
          <path d="M 178 350 L 242 350 L 238 368 L 182 368 Z" fill="url(#${uid}-gold)"/>
        </g>
      `;
    case 'lolita-lace':
    default:
      return `
        <g stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M 174 266 L 246 266 L 240 356 C 266 392 276 436 284 468 Q 210 490 136 468 C 144 436 154 392 180 356 Z" fill="${grad}"/>
          <!-- White lace apron -->
          <path d="M 192 356 L 228 356 L 244 456 Q 210 468 176 456 Z" fill="#fff8fc" stroke="${a}" stroke-width="1.4"/>
          <path d="M 136 468 Q 154 480 172 468 Q 190 480 210 468 Q 230 480 248 468 Q 266 480 284 468" fill="none" stroke="#fff8fc" stroke-width="5"/>
          <rect x="180" y="348" width="60" height="12" rx="3" fill="${a}"/>
          <path d="M 210 296 L 198 286 L 198 306 Z M 210 296 L 222 286 L 222 306 Z" fill="${a}" stroke="#fff" stroke-width="1"/>
        </g>
      `;
  }
}

function renderFaceAndMakeup(state, uid) {
  const skin = getSkin(state.skinId);
  const stroke = shadeHex(skin.shade, -0.35);
  const shadowColor = state.eyeshadowColor || '#f05ca8';
  const browColor = state.browColor || '#1c1824';
  const eyeLColor = state.eyeColor || '#e4589d';
  const eyeRColor = state.heterochromia ? (state.eyeColorRight || '#3de09b') : eyeLColor;
  const blushColor = state.blushColor || '#f57cb2';
  const lipColor = state.lipColor || '#e33b87';

  // --- BLUSH ---
  let blush = '';
  if (state.blushId === 'soft') {
    blush = `
      <ellipse cx="177" cy="188" rx="16" ry="10" fill="url(#${uid}-blush)"/>
      <ellipse cx="243" cy="188" rx="16" ry="10" fill="url(#${uid}-blush)"/>
    `;
  } else if (state.blushId === 'igari') {
    blush = `
      <ellipse cx="179" cy="186" rx="19" ry="10" fill="url(#${uid}-blush)"/>
      <ellipse cx="241" cy="186" rx="19" ry="10" fill="url(#${uid}-blush)"/>
      <ellipse cx="210" cy="184" rx="17" ry="6.5" fill="url(#${uid}-blush)" opacity="0.85"/>
    `;
  } else if (state.blushId === 'hearts') {
    blush = `
      <ellipse cx="177" cy="188" rx="16" ry="10" fill="url(#${uid}-blush)"/>
      <ellipse cx="243" cy="188" rx="16" ry="10" fill="url(#${uid}-blush)"/>
      <path d="M 176 189 C 176 186 171 185 171 188 C 171 191 176 194 176 194 C 176 194 181 191 181 188 C 181 185 176 186 176 189 Z" fill="${blushColor}" opacity="0.9"/>
      <path d="M 244 189 C 244 186 239 185 239 188 C 239 191 244 194 244 194 C 244 194 249 191 249 188 C 249 185 244 186 244 189 Z" fill="${blushColor}" opacity="0.9"/>
    `;
  } else if (state.blushId === 'contour') {
    blush = `
      <path d="M 161 184 Q 174 196 190 202" fill="none" stroke="${shadeHex(skin.shade, -0.25)}" stroke-width="8" stroke-linecap="round" opacity="0.45"/>
      <path d="M 259 184 Q 246 196 230 202" fill="none" stroke="${shadeHex(skin.shade, -0.25)}" stroke-width="8" stroke-linecap="round" opacity="0.45"/>
      <ellipse cx="174" cy="185" rx="15" ry="7" transform="rotate(-18 174 185)" fill="url(#${uid}-blush)"/>
      <ellipse cx="246" cy="185" rx="15" ry="7" transform="rotate(18 246 185)" fill="url(#${uid}-blush)"/>
      <ellipse cx="176" cy="179" rx="9" ry="2.5" transform="rotate(-18 176 179)" fill="#ffffff" opacity="0.55"/>
      <ellipse cx="244" cy="179" rx="9" ry="2.5" transform="rotate(18 244 179)" fill="#ffffff" opacity="0.55"/>
    `;
  } else if (state.blushId === 'stars') {
    blush = `
      <ellipse cx="177" cy="188" rx="16" ry="10" fill="url(#${uid}-blush)"/>
      <ellipse cx="243" cy="188" rx="16" ry="10" fill="url(#${uid}-blush)"/>
      <path d="M 176 182 L 177.8 186.2 L 182 187.5 L 177.8 189 L 176 193 L 174.2 189 L 170 187.5 L 174.2 186.2 Z" fill="#fff" opacity="0.92"/>
      <path d="M 244 182 L 245.8 186.2 L 250 187.5 L 245.8 189 L 244 193 L 242.2 189 L 238 187.5 L 242.2 186.2 Z" fill="#fff" opacity="0.92"/>
    `;
  }

  // --- EYESHADOW ---
  let eyeshadow = '';
  if (state.eyeshadowId === 'smoky') {
    eyeshadow = `
      <path d="M 161 168 C 165 148 192 144 203 160 L 200 168 Q 184 155 166 170 Z" fill="url(#${uid}-shadow-lid)"/>
      <path d="M 259 168 C 255 148 228 144 217 160 L 220 168 Q 236 155 254 170 Z" fill="url(#${uid}-shadow-lid)"/>
      <path d="M 168 170 Q 185 178 200 169" fill="none" stroke="${shadowColor}" stroke-width="4" opacity="0.48" stroke-linecap="round"/>
      <path d="M 252 170 Q 235 178 220 169" fill="none" stroke="${shadowColor}" stroke-width="4" opacity="0.48" stroke-linecap="round"/>
    `;
  } else if (state.eyeshadowId === 'cutcrease') {
    eyeshadow = `
      <path d="M 160 166 Q 178 144 202 158 L 200 166 Q 184 152 167 167 Z" fill="${shadowColor}" opacity="0.76"/>
      <path d="M 260 166 Q 242 144 218 158 L 220 166 Q 236 152 253 167 Z" fill="${shadowColor}" opacity="0.76"/>
      <path d="M 169 163 Q 184 148 200 160" fill="none" stroke="#fff7fb" stroke-width="2.2" opacity="0.92"/>
      <path d="M 251 163 Q 236 148 220 160" fill="none" stroke="#fff7fb" stroke-width="2.2" opacity="0.92"/>
      <path d="M 165 156 Q 184 142 201 154" fill="none" stroke="${shadeHex(shadowColor, -0.4)}" stroke-width="1.4" opacity="0.8"/>
      <path d="M 255 156 Q 236 142 219 154" fill="none" stroke="${shadeHex(shadowColor, -0.4)}" stroke-width="1.4" opacity="0.8"/>
    `;
  } else if (state.eyeshadowId === 'ombre') {
    eyeshadow = `
      <path d="M 161 166 Q 176 145 202 159 L 200 167 Q 184 152 168 167 Z" fill="url(#${uid}-shadow-lid)"/>
      <path d="M 259 166 Q 244 145 218 159 L 220 167 Q 236 152 252 167 Z" fill="url(#${uid}-shadow-lid)"/>
      <circle cx="185" cy="159" r="5" fill="#fff0c9" opacity="0.55"/>
      <circle cx="235" cy="159" r="5" fill="#fff0c9" opacity="0.55"/>
    `;
  } else if (state.eyeshadowId === 'mermaid') {
    eyeshadow = `
      <path d="M 162 166 Q 180 144 202 160 L 200 166 Q 184 152 168 166 Z" fill="${shadowColor}" opacity="0.62"/>
      <path d="M 258 166 Q 240 144 218 160 L 220 166 Q 236 152 252 166 Z" fill="${shadowColor}" opacity="0.62"/>
      <circle cx="198" cy="166" r="3" fill="#ffffff" opacity="0.88"/>
      <circle cx="222" cy="166" r="3" fill="#ffffff" opacity="0.88"/>
      <circle cx="176" cy="157" r="1.4" fill="#fff"/><circle cx="244" cy="157" r="1.4" fill="#fff"/>
    `;
  } else if (state.eyeshadowId === 'spiderweb') {
    eyeshadow = `
      <path d="M 159 166 Q 178 144 202 158 L 200 166 Q 184 152 168 167 Z" fill="url(#${uid}-shadow-lid)"/>
      <path d="M 261 166 Q 242 144 218 158 L 220 166 Q 236 152 252 167 Z" fill="url(#${uid}-shadow-lid)"/>
      <path d="M 166 164 L 154 156 M 164 166 L 152 166 M 157 159 Q 158 164 156 167" stroke="#1a1021" stroke-width="1" opacity="0.8"/>
      <path d="M 254 164 L 266 156 M 256 166 L 268 166 M 263 159 Q 262 164 264 167" stroke="#1a1021" stroke-width="1" opacity="0.8"/>
    `;
  } else if (state.eyeshadowId === 'gold-cut') {
    eyeshadow = `
      <path d="M 158 164 Q 178 144 202 158 L 200 166 Q 184 152 168 167 Z" fill="url(#${uid}-gold)" opacity="0.88"/>
      <path d="M 262 164 Q 242 144 218 158 L 220 166 Q 236 152 252 167 Z" fill="url(#${uid}-gold)" opacity="0.88"/>
      <path d="M 168 154 Q 184 146 200 156" fill="none" stroke="${shadowColor}" stroke-width="2"/>
      <path d="M 252 154 Q 236 146 220 156" fill="none" stroke="${shadowColor}" stroke-width="2"/>
    `;
  }

  // --- PUPILS ---
  const renderPupil = (cx, cy, color) => {
    switch (state.eyeStyle) {
      case 'heart':
        return `<path d="M ${cx} ${cy - 2} C ${cx} ${cy - 5} ${cx - 4.5} ${cy - 5} ${cx - 4.5} ${cy - 1.5} C ${cx - 4.5} ${cy + 2} ${cx} ${cy + 5} ${cx} ${cy + 5} C ${cx} ${cy + 5} ${cx + 4.5} ${cy + 2} ${cx + 4.5} ${cy - 1.5} C ${cx + 4.5} ${cy - 5} ${cx} ${cy - 5} ${cx} ${cy - 2} Z" fill="#170b1f"/>`;
      case 'lightning':
        return `<polygon points="${cx + 1},${cy - 6} ${cx - 3.5},${cy + 0.5} ${cx + 0.5},${cy + 0.5} ${cx - 1.5},${cy + 6.5} ${cx + 4},${cy - 1} ${cx},${cy - 1}" fill="#120d1a"/>`;
      case 'starry':
        return `<circle cx="${cx}" cy="${cy}" r="4.2" fill="#120d1a"/><path d="M ${cx} ${cy - 3.5} L ${cx + 1} ${cy - 1} L ${cx + 3.5} ${cy} L ${cx + 1} ${cy + 1} L ${cx} ${cy + 3.5} L ${cx - 1} ${cy + 1} L ${cx - 3.5} ${cy} L ${cx - 1} ${cy - 1} Z" fill="${shadeHex(color, 0.7)}"/>`;
      case 'slit':
        return `<ellipse cx="${cx}" cy="${cy}" rx="2.1" ry="6.2" fill="#120d1a"/>`;
      case 'cat':
        return `<ellipse cx="${cx}" cy="${cy}" rx="3.4" ry="5.6" fill="#120d1a"/>`;
      default:
        return `<circle cx="${cx}" cy="${cy}" r="4.5" fill="#120d1a"/>`;
    }
  };

  // --- EYELINER & LASHES ---
  let liner = '';
  const lColor = '#140c1a';
  if (state.eyelinerId === 'graphic') {
    liner = `
      <path d="M 161 163 L 170 165 Q 185 151 201 164" fill="none" stroke="${lColor}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 157 156 Q 178 143 198 154" fill="none" stroke="${state.eyeshadowColor || '#28d5d0'}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M 259 163 L 250 165 Q 235 151 219 164" fill="none" stroke="${lColor}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 263 156 Q 242 143 222 154" fill="none" stroke="${state.eyeshadowColor || '#28d5d0'}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M 171 165 L 163 158 M 176 159 L 172 152 M 249 165 L 257 158 M 244 159 L 248 152" stroke="${lColor}" stroke-width="2" stroke-linecap="round"/>
    `;
  } else if (state.eyelinerId === 'spider') {
    liner = `
      <path d="M 162 162 Q 182 149 201 165" fill="none" stroke="${lColor}" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M 169 164 L 158 154 M 175 158 L 167 148 M 183 155 L 179 144 M 192 157 L 191 149" stroke="${lColor}" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M 174 171 L 170 177 M 182 174 L 180 180 M 190 173 L 191 178" stroke="${lColor}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M 258 162 Q 238 149 219 165" fill="none" stroke="${lColor}" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M 251 164 L 262 154 M 245 158 L 253 148 M 237 155 L 241 144 M 228 157 L 229 149" stroke="${lColor}" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M 246 171 L 250 177 M 238 174 L 240 180 M 230 173 L 229 178" stroke="${lColor}" stroke-width="1.4" stroke-linecap="round"/>
    `;
  } else if (state.eyelinerId === 'doll') {
    liner = `
      <path d="M 165 166 Q 184 150 201 164" fill="none" stroke="${lColor}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 168 165 L 161 159 M 176 159 L 172 152 M 255 166 Q 236 150 219 164" fill="none" stroke="${lColor}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 252 165 L 259 159 M 244 159 L 248 152" stroke="${lColor}" stroke-width="2" stroke-linecap="round"/>
      <path d="M 176 173 L 174 176 M 185 174 L 185 177 M 244 173 L 246 176 M 235 174 L 235 177" stroke="${lColor}" stroke-width="1.3" stroke-linecap="round"/>
    `;
  } else if (state.eyelinerId === 'kohl') {
    liner = `
      <path d="M 161 165 Q 184 150 201 165 Q 186 178 168 167 Z" fill="none" stroke="${lColor}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M 259 165 Q 236 150 219 165 Q 234 178 252 167 Z" fill="none" stroke="${lColor}" stroke-width="3.2" stroke-linejoin="round"/>
    `;
  } else {
    // mega winged
    liner = `
      <path d="M 158 158 L 170 166 Q 184 150 201 165" fill="none" stroke="${lColor}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 158 158 L 168 156 L 176 160 Z" fill="${lColor}"/>
      <path d="M 262 158 L 250 166 Q 236 150 219 165" fill="none" stroke="${lColor}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 262 158 L 252 156 L 244 160 Z" fill="${lColor}"/>
      <path d="M 174 158 L 169 152 M 182 155 L 180 149 M 246 158 L 251 152 M 238 155 L 240 149" stroke="${lColor}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M 171 168 Q 186 175 198 168 M 249 168 Q 234 175 222 168" fill="none" stroke="${lColor}" stroke-width="1.2" opacity="0.7"/>
    `;
  }

  // --- BROWS ---
  let brows = '';
  if (state.browId === 'sharp') {
    brows = `
      <path d="M 164 148 L 186 138 L 201 144 L 185 142 Z" fill="${browColor}"/>
      <path d="M 256 148 L 234 138 L 219 144 L 235 142 Z" fill="${browColor}"/>
    `;
  } else if (state.browId === 'bold') {
    brows = `
      <path d="M 164 146 Q 182 135 201 142 Q 184 141 166 150 Z" fill="${browColor}"/>
      <path d="M 256 146 Q 238 135 219 142 Q 236 141 254 150 Z" fill="${browColor}"/>
    `;
  } else if (state.browId === 'soft') {
    brows = `
      <path d="M 167 146 Q 184 140 200 144" fill="none" stroke="${browColor}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 253 146 Q 236 140 220 144" fill="none" stroke="${browColor}" stroke-width="3.2" stroke-linecap="round"/>
    `;
  } else if (state.browId === 'curved') {
    brows = `
      <path d="M 164 149 Q 182 131 200 143" fill="none" stroke="${browColor}" stroke-width="3.1" stroke-linecap="round"/>
      <path d="M 256 149 Q 238 131 220 143" fill="none" stroke="${browColor}" stroke-width="3.1" stroke-linecap="round"/>
    `;
  } else {
    // arched
    brows = `
      <path d="M 164 148 Q 182 136 201 143 Q 185 141 166 150 Z" fill="${browColor}"/>
      <path d="M 256 148 Q 238 136 219 143 Q 235 141 254 150 Z" fill="${browColor}"/>
    `;
  }

  // --- LIPS ---
  const lipStroke = shadeHex(lipColor, -0.45);
  let lips = `
    <path d="M 193 205 Q 202 197 210 201 Q 218 197 227 205 Q 218 214 210 214 Q 202 214 193 205 Z" fill="url(#${uid}-lip)" stroke="${lipStroke}" stroke-width="1"/>
    <path d="M 194 205 Q 210 207 226 205" fill="none" stroke="${lipStroke}" stroke-width="1.2"/>
  `;
  if (state.lipId === 'bow') {
    lips = `
      <path d="M 196 205 Q 204 196 210 201 Q 216 196 224 205 Q 218 214 210 214 Q 202 214 196 205 Z" fill="url(#${uid}-lip)" stroke="${lipStroke}" stroke-width="1"/>
      <path d="M 197 205 Q 210 207 223 205" fill="none" stroke="${lipStroke}" stroke-width="1.2"/>
      <ellipse cx="210" cy="210" rx="5.5" ry="2.1" fill="#fff" opacity="0.58"/>
    `;
  } else if (state.lipId === 'gloss') {
    lips += `<ellipse cx="206" cy="210" rx="5" ry="1.8" fill="#ffffff" opacity="0.72"/><circle cx="216" cy="209.5" r="1.4" fill="#ffffff" opacity="0.75"/>`;
  } else if (state.lipId === 'metallic') {
    lips += `<path d="M 200 202 Q 210 199 220 202" fill="none" stroke="#fff9d6" stroke-width="1.8" opacity="0.8"/><ellipse cx="210" cy="210" rx="7" ry="2" fill="#fff9d6" opacity="0.65"/>`;
  } else if (state.lipId === 'ombre') {
    lips = `
      <path d="M 193 205 Q 202 197 210 201 Q 218 197 227 205 Q 218 214 210 214 Q 202 214 193 205 Z" fill="${lipStroke}" stroke="#140914" stroke-width="1"/>
      <ellipse cx="210" cy="206" rx="9.5" ry="5" fill="${shadeHex(lipColor, 0.25)}" opacity="0.88"/>
      <path d="M 194 205 Q 210 207 226 205" fill="none" stroke="#140914" stroke-width="1.2"/>
      <ellipse cx="209" cy="210" rx="4" ry="1.4" fill="#fff" opacity="0.55"/>
    `;
  } else if (state.lipId === 'drip') {
    lips += `
      <path d="M 220 208 C 221 215 224 221 221 224 C 218 221 220 215 219 208 Z" fill="${lipColor}"/>
      <ellipse cx="205" cy="210" rx="4.5" ry="1.6" fill="#fff" opacity="0.68"/>
    `;
  }

  const fangs = state.fangs ? `
    <g>
      <polygon points="200,205.5 204,205.5 202,211" fill="#ffffff" stroke="#d8c8d2" stroke-width="0.6"/>
      <polygon points="216,205.5 220,205.5 218,211" fill="#ffffff" stroke="#d8c8d2" stroke-width="0.6"/>
    </g>
  ` : '';

  // --- MONSTER FACE MARKS ---
  let mark = '';
  if (state.mark === 'heart') {
    mark = `<path d="M 239 193 C 239 190 235 189 235 192 C 235 194.5 239 197.5 239 197.5 C 239 197.5 243 194.5 243 192 C 243 189 239 190 239 193 Z" fill="#e63c8c" stroke="#1a0d1c" stroke-width="0.8"/>`;
  } else if (state.mark === 'stitches') {
    mark = `
      <g stroke="#2a2433" stroke-width="1.3" stroke-linecap="round">
        <path d="M 232 192 L 248 188 M 235 188 L 236 194 M 240 187 L 241 193 M 245 185 L 246 191"/>
        <path d="M 205 235 L 218 232 M 208 231 L 209 237 M 214 230 L 215 236"/>
      </g>
    `;
  } else if (state.mark === 'crescent') {
    mark = `<path d="M 210 124 A 5.5 5.5 0 1 0 214 134 A 4 4 0 1 1 210 124 Z" fill="url(#${uid}-gold)" stroke="#6e4a10" stroke-width="0.6"/>`;
  } else if (state.mark === 'freckles') {
    mark = `
      <g fill="#f089b4" opacity="0.88">
        <circle cx="176" cy="184" r="1.4"/><circle cx="182" cy="187" r="1.2"/><circle cx="172" cy="189" r="1.1"/>
        <circle cx="244" cy="184" r="1.4"/><circle cx="238" cy="187" r="1.2"/><circle cx="248" cy="189" r="1.1"/>
        <circle cx="206" cy="184" r="1"/><circle cx="214" cy="185" r="1.1"/>
      </g>
    `;
  } else if (state.mark === 'gem') {
    mark = `
      <polygon points="210,126 214,132 210,138 206,132" fill="#25d4de" stroke="url(#${uid}-gold)" stroke-width="1.3"/>
      <circle cx="243" cy="192" r="2.2" fill="url(#${uid}-gold)"/>
    `;
  } else if (state.mark === 'bat') {
    mark = `<path d="M 241 191 L 236 187 L 238 192 L 235 194 L 241 193 L 247 194 L 244 192 L 246 187 Z" fill="#181020"/>`;
  } else if (state.mark === 'glitter') {
    mark = `
      <polygon points="184,177 186,181 184,185 182,181" fill="#fff" stroke="#a6f5ff" stroke-width="0.8"/>
      <polygon points="236,177 238,181 236,185 234,181" fill="#fff" stroke="#ffb3e6" stroke-width="0.8"/>
      <circle cx="176" cy="180" r="1.8" fill="#ffb3e6"/><circle cx="244" cy="180" r="1.8" fill="#a6f5ff"/>
    `;
  }

  return `
    <g class="doll-head">
      <!-- Head shape -->
      <path d="M 159 148 C 158 112 180 96 210 96 C 240 96 262 112 261 148 C 260 185 242 214 218 225 Q 210 229 202 225 C 178 214 160 185 159 148 Z"
            fill="url(#${uid}-face-grad)" stroke="${stroke}" stroke-width="1.5"/>

      <!-- Clipped facial makeup -->
      <g clip-path="url(#${uid}-face-clip)">
        ${blush}
        ${eyeshadow}
      </g>

      <!-- Open Eyes (animated blink class hides iris group & shows closed lash arc) -->
      <g class="doll-eyes-open">
        <!-- Left eye -->
        <path d="M 169 167 Q 184 152 200 165 Q 186 177 169 167 Z" fill="#fffcfd" stroke="${stroke}" stroke-width="0.6"/>
        <g clip-path="url(#${uid}-eye-l)">
          <ellipse cx="185" cy="165" rx="9.2" ry="9.8" fill="url(#${uid}-iris-l)"/>
          ${renderPupil(185, 165, eyeLColor)}
          <!-- Upper lash shadow -->
          <path d="M 168 164 Q 184 150 202 164 L 202 152 L 168 152 Z" fill="#180d20" opacity="0.22"/>
          <!-- Glossy catchlights -->
          <circle cx="180.5" cy="160.5" r="3.1" fill="#ffffff"/>
          <circle cx="189.5" cy="169" r="1.4" fill="#ffffff" opacity="0.9"/>
        </g>

        <!-- Right eye -->
        <path d="M 220 165 Q 236 152 251 167 Q 234 177 220 165 Z" fill="#fffcfd" stroke="${stroke}" stroke-width="0.6"/>
        <g clip-path="url(#${uid}-eye-r)">
          <ellipse cx="235" cy="165" rx="9.2" ry="9.8" fill="url(#${uid}-iris-r)"/>
          ${renderPupil(235, 165, eyeRColor)}
          <path d="M 218 164 Q 236 150 252 164 L 252 152 L 218 152 Z" fill="#180d20" opacity="0.22"/>
          <circle cx="230.5" cy="160.5" r="3.1" fill="#ffffff"/>
          <circle cx="239.5" cy="169" r="1.4" fill="#ffffff" opacity="0.9"/>
        </g>

        ${liner}
      </g>

      <!-- Closed Eyelids (shown briefly during blink animation) -->
      <g class="doll-eyes-closed">
        <path d="M 166 165 Q 184 176 201 166" fill="none" stroke="#140c1a" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M 219 166 Q 236 176 254 165" fill="none" stroke="#140c1a" stroke-width="3.6" stroke-linecap="round"/>
      </g>

      ${brows}

      <!-- Cute button nose -->
      <path d="M 205 186 Q 210 190 215 186" fill="none" stroke="${stroke}" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
      <ellipse cx="210" cy="183.5" rx="2.4" ry="1.8" fill="#ffffff" opacity="0.62"/>

      <!-- Lips + Fangs -->
      ${lips}
      ${fangs}

      <!-- Face Marks -->
      ${mark}
    </g>
  `;
}

function renderAccessories(state, uid) {
  const acc = state.accessories || [];
  const c = state.accColor || '#e63c8c';
  const dark = shadeHex(c, -0.45);
  let out = '';

  // Neck chokers
  if (acc.includes('choker-heart')) {
    out += `<rect x="195" y="241" width="30" height="6.5" rx="2" fill="#181020" stroke="${c}" stroke-width="1"/><path d="M 210 249 C 210 246 205 245 205 248.5 C 205 251 210 254 210 254 C 210 254 215 251 215 248.5 C 215 245 210 246 210 249 Z" fill="${c}" stroke="#fff" stroke-width="0.7"/>`;
  } else if (acc.includes('choker-bolt')) {
    out += `<rect x="195" y="241" width="30" height="6.5" rx="2" fill="#181020" stroke="${c}" stroke-width="1"/><polygon points="211,247 206,254 210,254 208,261 215,252 211,252" fill="${c}" stroke="#fff" stroke-width="0.6"/>`;
  } else if (acc.includes('choker-moon')) {
    out += `<rect x="195" y="241" width="30" height="6.5" rx="2" fill="#181020" stroke="${c}" stroke-width="1"/><path d="M 210 248 A 5 5 0 1 0 214 256 A 3.8 3.8 0 1 1 210 248 Z" fill="url(#${uid}-gold)"/>`;
  } else if (acc.includes('choker-pearl')) {
    out += `<g fill="#fff8fc" stroke="${c}" stroke-width="0.8">${[197, 203.5, 210, 216.5, 223].map((x) => `<circle cx="${x}" cy="${246 + Math.abs(x - 210) * -0.15}" r="3.1"/>`).join('')}</g>`;
  } else if (acc.includes('choker-royal')) {
    out += `<path d="M 191 244 Q 210 258 229 244 L 234 256 Q 210 272 186 256 Z" fill="url(#${uid}-gold)" stroke="#6e4a10" stroke-width="1.2"/><path d="M 192 250 Q 210 262 228 250" fill="none" stroke="#1cb4bd" stroke-width="3.2"/>`;
  }

  // Earrings
  if (acc.includes('earrings-bat')) {
    out += `
      <g fill="#1b1024" stroke="${c}" stroke-width="0.9">
        <path d="M 149 186 L 141 190 L 145 196 L 149 194 L 153 196 L 157 190 Z"/>
        <path d="M 271 186 L 263 190 L 267 196 L 271 194 L 275 196 L 279 190 Z"/>
      </g>
    `;
  } else if (acc.includes('earrings-bolt')) {
    out += `
      <g fill="${c}" stroke="#fff" stroke-width="0.7">
        <polygon points="150,183 145,193 149,193 147,203 154,191 150,191"/>
        <polygon points="270,183 265,193 269,193 267,203 274,191 270,191"/>
      </g>
    `;
  } else if (acc.includes('earrings-hoop')) {
    out += `
      <g fill="none" stroke="url(#${uid}-gold)" stroke-width="3">
        <circle cx="151" cy="192" r="8"/><circle cx="269" cy="192" r="8"/>
      </g>
    `;
  } else if (acc.includes('earrings-shell')) {
    out += `
      <g fill="#fff6fa" stroke="${c}" stroke-width="1">
        <circle cx="151" cy="186" r="3"/><circle cx="151" cy="195" r="4.5"/>
        <circle cx="269" cy="186" r="3"/><circle cx="269" cy="195" r="4.5"/>
      </g>
    `;
  } else if (acc.includes('earrings-gold')) {
    out += `
      <g stroke="url(#${uid}-gold)" stroke-width="2.4" fill="none">
        <circle cx="151" cy="188" r="3.5"/><path d="M 151 191.5 L 151 203 M 146 196 L 156 196"/>
        <circle cx="269" cy="188" r="3.5"/><path d="M 269 191.5 L 269 203 M 264 196 L 274 196"/>
      </g>
    `;
  }

  // Headpieces
  if (acc.includes('bow-head')) {
    out += `
      <g transform="translate(244, 108) rotate(22)" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round">
        <path d="M 0 0 C -18 -16 -24 6 -16 14 C -8 18 0 6 0 0 Z" fill="${c}"/>
        <path d="M 0 0 C 18 -16 24 6 16 14 C 8 18 0 6 0 0 Z" fill="${c}"/>
        <circle cx="0" cy="2" r="5.5" fill="#181020" stroke="${c}" stroke-width="1.4"/>
      </g>
    `;
  }
  if (acc.includes('tiara')) {
    out += `
      <g stroke="#7a5310" stroke-width="1.2" stroke-linejoin="round">
        <path d="M 176 104 L 184 82 L 198 94 L 210 70 L 222 94 L 236 82 L 244 104 Q 210 98 176 104 Z" fill="url(#${uid}-gold)"/>
        <circle cx="210" cy="84" r="3.5" fill="${c}" stroke="#fff" stroke-width="0.9"/>
        <circle cx="188" cy="94" r="2.2" fill="#fff"/>
        <circle cx="232" cy="94" r="2.2" fill="#fff"/>
      </g>
    `;
  }

  // Sunglasses
  if (acc.includes('sunglasses')) {
    out += `
      <g>
        <path d="M 164 157 L 204 157 L 200 174 Q 182 180 166 172 Z" fill="#180e22" fill-opacity="0.72" stroke="${c}" stroke-width="2.4"/>
        <path d="M 216 157 L 256 157 L 254 172 Q 238 180 220 174 Z" fill="#180e22" fill-opacity="0.72" stroke="${c}" stroke-width="2.4"/>
        <line x1="204" y1="160" x2="216" y2="160" stroke="${c}" stroke-width="2.4"/>
        <path d="M 170 161 L 178 161 L 172 170 Z M 222 161 L 230 161 L 224 170 Z" fill="#fff" opacity="0.45"/>
      </g>
    `;
  }

  // Handheld Props
  if (acc.includes('purse-coffin')) {
    out += `
      <g transform="translate(262, 412)" stroke="${dark}" stroke-width="1.6" stroke-linejoin="round">
        <path d="M 12 0 C 4 -16 28 -16 20 0" fill="none" stroke="url(#${uid}-metal)" stroke-width="2.2"/>
        <polygon points="8,4 24,4 32,20 26,56 6,56 0,20" fill="#1b1024" stroke="${c}" stroke-width="2"/>
        <path d="M 16 18 C 16 14 10 13 10 17.5 C 10 21 16 26 16 26 C 16 26 22 21 22 17.5 C 22 13 16 14 16 18 Z" fill="${c}"/>
      </g>
    `;
  } else if (acc.includes('mic')) {
    const pos = state.pose === 'cute' ? 'translate(132, 398) rotate(-25)' : 'translate(134, 396) rotate(-32)';
    out += `
      <g transform="${pos}" stroke="#120d1a" stroke-width="1.4">
        <rect x="-4" y="0" width="8" height="34" rx="2.5" fill="url(#${uid}-metal)"/>
        <circle cx="0" cy="-6" r="10.5" fill="${c}"/>
        <path d="M -8 -10 L 8 -2 M -8 -2 L 8 -10" stroke="#fff" stroke-width="1.2" opacity="0.6"/>
      </g>
    `;
  } else if (acc.includes('spellbook')) {
    out += `
      <g transform="translate(116, 394) rotate(-14)" stroke="#6e4a10" stroke-width="1.6" stroke-linejoin="round">
        <rect x="0" y="0" width="32" height="44" rx="3" fill="${c}"/>
        <rect x="4" y="4" width="24" height="36" rx="1.5" fill="none" stroke="url(#${uid}-gold)" stroke-width="1.6"/>
        <circle cx="16" cy="22" r="6" fill="url(#${uid}-gold)"/>
      </g>
    `;
  }

  return `<g class="doll-accessories">${out}</g>`;
}

export function renderDollSVG(state, options = {}) {
  const uid = options.uid || 'doll';
  const zoom = Boolean(options.zoom);
  const viewBox = zoom ? '110 66 200 186' : '0 0 420 700';
  const hasDress = state.dressId && state.dressId !== 'none';

  return `
    <svg xmlns="http://www.w3.org/2000/svg"
         viewBox="${viewBox}"
         class="doll-svg ${zoom ? 'is-zoomed' : ''}"
         role="img"
         aria-label="Monster Glam fashion doll">
      ${renderDefs(state, uid)}
      <!-- Soft Stage Spotlight Aura -->
      <ellipse cx="210" cy="360" rx="150" ry="260" fill="url(#${uid}-aura)"/>
      <!-- Ground Shadow -->
      <ellipse cx="210" cy="656" rx="76" ry="13" fill="#08020d" opacity="0.58"/>
      <ellipse cx="210" cy="656" rx="54" ry="7" fill="#08020d" opacity="0.35"/>

      ${renderWings(state, uid)}
      ${renderHairBack(state, uid)}
      ${renderBody(state, uid)}
      ${renderTights(state, uid)}
      ${renderShoes(state, uid)}
      ${hasDress ? renderDress(state, uid) : `${renderBottom(state, uid)}${renderTop(state, uid)}`}
      ${renderEars(state, uid)}
      ${renderFaceAndMakeup(state, uid)}
      ${renderHairFront(state, uid)}
      ${renderAccessories(state, uid)}
    </svg>
  `;
}
