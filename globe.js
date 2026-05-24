/* ═══════════════════════════════════════════════════════════════
   STARS
═══════════════════════════════════════════════════════════════ */
(function () {
  const cv = document.getElementById('stars');
  const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
  resize();
  window.addEventListener('resize', resize);
  const ctx = cv.getContext('2d');
  const S = Array.from({ length: 1100 }, () => ({
    x:  Math.random() * innerWidth,
    y:  Math.random() * innerHeight,
    r:  Math.random() ** 2.2 * 1.5 + 0.15,
    o:  0.15 + Math.random() * 0.7,
    ph: Math.random() * Math.PI * 2,
    sp: 0.004 + Math.random() * 0.014,
  }));
  function frame() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    const t = performance.now() / 1000;
    for (const s of S) {
      const a = s.o * (0.5 + 0.5 * Math.sin(s.ph + t * s.sp * 10));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.283);
      ctx.fillStyle = `rgba(200,228,255,${a.toFixed(3)})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ═══════════════════════════════════════════════════════════════
   COLOR ENGINE — 20 planetary/political colors
═══════════════════════════════════════════════════════════════ */
const PAL = [
  '#c0392b', '#e67e22', '#d4ac0d', '#27ae60', '#1abc9c',
  '#2980b9', '#8e44ad', '#e91e63', '#ff5722', '#7cb342',
  '#00838f', '#6a1b9a', '#558b2f', '#0277bd', '#ad1457',
  '#ef6c00', '#00695c', '#283593', '#c62828', '#2e7d32',
];

function strHash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h;
}
function ccolor(name)        { return PAL[strHash(name || 'x') % PAL.length]; }
function lighten(hex, amt) {
  const n = parseInt(hex.replace('#', ''), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.min(255, r + ((255 - r) * amt) | 0);
  g = Math.min(255, g + ((255 - g) * amt) | 0);
  b = Math.min(255, b + ((255 - b) * amt) | 0);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
function fmtPop(n) {
  if (!n)     return '';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B PEOPLE';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M PEOPLE';
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K PEOPLE';
  return n + ' PEOPLE';
}

/* ═══════════════════════════════════════════════════════════════
   TEXTURES
═══════════════════════════════════════════════════════════════ */
function makeOceanTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0,   '#0a2c55');
  g.addColorStop(0.4, '#11447a');
  g.addColorStop(0.6, '#0d3d6e');
  g.addColorStop(1,   '#081e3f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2800; i++) {
    const x = Math.random() * 512, y = Math.random() * 256;
    const a = Math.random() * 0.06;
    ctx.fillStyle = `rgba(100,180,255,${a.toFixed(3)})`;
    ctx.fillRect(x, y, 1, 1);
  }
  return cv.toDataURL();
}

function makeReliefTexture() {
  const W = 1024, H = 512;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');

  const ocean = ctx.createLinearGradient(0, 0, 0, H);
  ocean.addColorStop(0,   '#1a4a7a');
  ocean.addColorStop(0.3, '#1e5a8a');
  ocean.addColorStop(0.7, '#1a4f78');
  ocean.addColorStop(1,   '#163c5c');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, W, H);

  const imageData = ctx.getImageData(0, 0, W, H);
  const d = imageData.data;

  const terrain = [
    { t: 0.00, r:  20, g:  60, b: 110 },
    { t: 0.38, r:  28, g:  90, b: 145 },
    { t: 0.42, r: 210, g: 185, b: 130 },
    { t: 0.46, r: 120, g: 160, b:  70 },
    { t: 0.56, r:  80, g: 130, b:  50 },
    { t: 0.65, r: 140, g: 110, b:  70 },
    { t: 0.74, r: 160, g: 130, b:  90 },
    { t: 0.82, r: 110, g:  90, b:  80 },
    { t: 0.90, r: 160, g: 155, b: 150 },
    { t: 1.00, r: 240, g: 240, b: 248 },
  ];

  function lerpColor(a, b, t) {
    return [a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t];
  }
  function terrainColor(v) {
    for (let i = 1; i < terrain.length; i++) {
      if (v <= terrain[i].t) {
        const lo = terrain[i - 1], hi = terrain[i];
        return lerpColor(lo, hi, (v - lo.t) / (hi.t - lo.t));
      }
    }
    return [240, 240, 248];
  }

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2 - Math.PI;
      const lat = (y / H) * Math.PI - Math.PI / 2;

      let v = 0;
      v += 0.40 * Math.sin(lon *  1.2 + 0.9) * Math.cos(lat *  1.5 - 0.4);
      v += 0.18 * Math.sin(lon *  2.8 - 1.1) * Math.cos(lat *  2.9 + 0.7);
      v += 0.12 * Math.sin(lon *  5.1 + 0.3) * Math.cos(lat *  4.8 - 1.2);
      v += 0.07 * Math.sin(lon *  9.4 - 2.1) * Math.cos(lat *  8.3 + 0.5);
      v += 0.04 * Math.sin(lon * 17.3 + 1.5) * Math.cos(lat * 14.7 - 0.8);
      v += 0.02 * Math.sin(lon * 31.0 - 0.9) * Math.cos(lat * 27.1 + 1.3);

      const absLat    = Math.abs(lat);
      const poleBlend = Math.max(0, (absLat - 1.22) / 0.35);
      v = v * (1 - poleBlend) + 0.88 * poleBlend;
      v = Math.pow(Math.max(0, Math.min(1, (v + 1) / 2)), 0.88);

      const [r, g, b] = terrainColor(v);
      const idx = (y * W + x) * 4;
      const dv_dx = (v - ((x > 0)
        ? (Math.sin((((x - 1) / W) * Math.PI * 2 - Math.PI) * 1.2 + 0.9) * Math.cos(lat * 1.5 - 0.4) * 0.4 + 0.5)
        : v)) * 3.5;
      const shade = Math.min(1.2, Math.max(0.55, 1.0 + dv_dx * 0.55));

      d[idx]     = Math.min(255, r * shade);
      d[idx + 1] = Math.min(255, g * shade);
      d[idx + 2] = Math.min(255, b * shade);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
  return cv.toDataURL();
}

let _oceanTex = null, _reliefTex = null;
function getOceanTex()  { return _oceanTex  || (_oceanTex  = makeOceanTexture()); }
function getReliefTex() { return _reliefTex || (_reliefTex = makeReliefTexture()); }

/* ═══════════════════════════════════════════════════════════════
   GLOBE
═══════════════════════════════════════════════════════════════ */
const GEO = 'https://raw.githubusercontent.com/vasturiano/globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson';

const elIso  = document.getElementById('cp-iso');
const elName = document.getElementById('cp-name');
const elCont = document.getElementById('cp-cont');
const elPop  = document.getElementById('cp-pop');
const elBN   = document.getElementById('bn');
const elNC   = document.getElementById('nc');

let hov = null;
let capCol  = () => '#2980b9';
let sideCol = () => 'rgba(0,0,0,0.18)';
let alt     = () => 0.005;
let currentMode = 'political';

const world = Globe()
  .width(innerWidth).height(innerHeight)
  .backgroundColor('#06101e')
  .showAtmosphere(true)
  .atmosphereColor('#3b8fd4')
  .atmosphereAltitude(0.25)
  .globeImageUrl(getOceanTex())
  (document.getElementById('gc'));

/* ── Mode switch (called from HTML buttons) ── */
window.setMode = function setMode(mode) {
  if (mode === currentMode) return;
  currentMode = mode;
  document.getElementById('btn-political').classList.toggle('active', mode === 'political');
  document.getElementById('btn-relief').classList.toggle('active', mode === 'relief');

  if (mode === 'relief') {
    world
      .globeImageUrl(getReliefTex())
      .polygonCapColor(() => 'rgba(0,0,0,0)')
      .polygonSideColor(() => 'rgba(0,0,0,0)')
      .polygonStrokeColor(() => 'rgba(255,255,255,0.18)')
      .polygonAltitude(() => 0.001);
  } else {
    world
      .globeImageUrl(getOceanTex())
      .polygonCapColor(capCol)
      .polygonSideColor(sideCol)
      .polygonStrokeColor(() => 'rgba(255,255,255,0.10)')
      .polygonAltitude(alt);
  }
};

/* ── Load GeoJSON ── */
fetch(GEO)
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(({ features }) => {
    capCol  = f => f === hov ? lighten(ccolor(f.properties.NAME), 0.44) : ccolor(f.properties.NAME);
    sideCol = f => f === hov ? 'rgba(255,210,80,0.22)' : 'rgba(0,0,0,0.18)';
    alt     = f => f === hov ? 0.03 : 0.005;

    world
      .polygonsData(features)
      .polygonCapColor(capCol)
      .polygonSideColor(sideCol)
      .polygonStrokeColor(() => 'rgba(255,255,255,0.10)')
      .polygonAltitude(alt)
      .polygonsTransitionDuration(280)
      .polygonLabel(f => `
        <div class="lbl">
          <div class="lbl-iso">${f.properties.ISO_A3 || ''}</div>
          <div class="lbl-name">${f.properties.NAME || 'Unknown'}</div>
          <div class="lbl-cont">${f.properties.CONTINENT || ''}</div>
        </div>`)
      .onPolygonHover(f => {
        hov = f || null;
        if (currentMode === 'political') {
          world.polygonCapColor(capCol).polygonSideColor(sideCol).polygonAltitude(alt);
        }
        if (f) {
          const p = f.properties;
          elIso.textContent  = p.ISO_A3 || '';
          elName.textContent = p.NAME   || 'Unknown';
          elCont.textContent = p.CONTINENT || '';
          elPop.textContent  = fmtPop(p.POP_EST);
          elBN.textContent   = p.NAME  || '';
        } else {
          elIso.textContent = elCont.textContent = elPop.textContent = '';
          elName.textContent = 'HOVER A NATION';
          elBN.textContent   = '—';
        }
      });

    elNC.textContent = features.length;

    const ld = document.getElementById('load');
    ld.classList.add('out');
    setTimeout(() => ld.remove(), 1200);

    const ctrl = world.controls();
    ctrl.autoRotate      = true;
    ctrl.autoRotateSpeed = 0.25;
    ctrl.minDistance     = 112;
    ctrl.maxDistance     = 560;
    ctrl.enableDamping   = true;
    ctrl.dampingFactor   = 0.05;

    let rt;
    const gc = document.getElementById('gc');
    gc.addEventListener('pointerdown', () => { ctrl.autoRotate = false; clearTimeout(rt); });
    gc.addEventListener('pointerup',   () => { rt = setTimeout(() => ctrl.autoRotate = true, 5000); });
  })
  .catch(err => {
    document.getElementById('lmsg').textContent = 'NETWORK ERROR';
    document.getElementById('lsub').textContent = 'REQUIRES INTERNET ACCESS';
    console.error(err);
  });

window.addEventListener('resize', () => world.width(innerWidth).height(innerHeight));
