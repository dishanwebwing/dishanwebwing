/**
 * "Video Ribbon" engine — a port of the Vante scroll-portfolio script (three.js 0.170.0).
 * Rail maths, shader, scroll timeline, grid landing and hover pill follow the original exactly.
 * Adaptations for this site: our project videos (or a screenshot / branded texture when a site
 * could not be recorded), progress read from the section's position on the page, pause while the
 * section is off screen, pixel ratio capped at 1.5 on small screens, click opens the case study.
 */
import * as THREE from 'three';

export type RibbonItem = {
  slug: string;
  title: string;
  video: string | null;
  image: string | null;
  mobile: string | null;
  initials: string;
  domain: string;
};

export type RibbonEls = {
  track: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  l1: HTMLElement;
  l2: HTMLElement;
  cap: HTMLElement;
  hint: HTMLElement;
  cross: HTMLElement;
  glow: HTMLElement;
  rule: HTMLElement;
  name: HTMLElement;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/** Branded stand-in texture for a site we could not record or screenshot (gradient, initials, phone shot). */
function placeholderTexture(item: RibbonItem, onReady: (aspect: number) => void) {
  const cv = document.createElement('canvas');
  cv.width = 1280;
  cv.height = 800;
  const g = cv.getContext('2d')!;
  const draw = (phone?: HTMLImageElement) => {
    const bg = g.createRadialGradient(1024, 0, 40, 1024, 0, 1400);
    bg.addColorStop(0, '#2b3444');
    bg.addColorStop(0.55, '#111827');
    bg.addColorStop(1, '#0b0f17');
    g.fillStyle = bg;
    g.fillRect(0, 0, 1280, 800);
    const glow = g.createRadialGradient(240, 820, 10, 240, 820, 520);
    glow.addColorStop(0, 'rgba(242,101,34,.38)');
    glow.addColorStop(1, 'rgba(242,101,34,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, 1280, 800);
    g.fillStyle = '#f4f1ea';
    g.font = '500 210px "Inter Tight", Inter, system-ui, sans-serif';
    g.textBaseline = 'alphabetic';
    g.fillText(item.initials, 110, 470);
    g.globalAlpha = 0.7;
    g.font = '400 40px "Inter Tight", Inter, system-ui, sans-serif';
    g.fillText(item.domain, 116, 560);
    g.globalAlpha = 1;
    if (phone) {
      const h = 640, w = (h * phone.naturalWidth) / phone.naturalHeight, x = 1280 - w - 120, y = 80, r = 34;
      g.save();
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.clip();
      g.drawImage(phone, x, y, w, h);
      g.restore();
      g.strokeStyle = 'rgba(244,241,234,.18)';
      g.lineWidth = 6;
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.stroke();
    }
    tex.needsUpdate = true;
  };
  const tex = new THREE.CanvasTexture(cv);
  draw();
  onReady(1280 / 800);
  if (item.mobile) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => draw(img);
    img.src = item.mobile;
  }
  return tex;
}

export function createRibbon(
  els: RibbonEls,
  items: RibbonItem[],
  opts: { onOpen: (slug: string) => void },
): { dispose: () => void } | null {
  /* ---------- renderer ---------- */
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: els.canvas, antialias: true, alpha: true });
  } catch {
    return null; // no WebGL: the caller shows the poster grid
  }
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const FOV = 35,
    camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

  /* ---------- ribbon path ---------- */
  let PATH_L = 1;
  const SAMPLES = 1200,
    pathP: THREE.Vector3[] = [],
    pathT: THREE.Vector3[] = [];
  const PH0 = -1.5,
    PH1 = Math.PI * 2 + 1.35;
  function buildPath() {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160,
        ph = mix(PH0, PH1, t),
        cs = Math.cos(ph),
        u = 2 * t - 1;
      // a shallow arc close to the camera, then long runs far behind it
      const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
      const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
      pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * 0.561, 0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63, -depth));
    }
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    path.arcLengthDivisions = 1500;
    PATH_L = path.getLength();
    pathP.length = pathT.length = 0;
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      pathP.push(path.getPointAt(u));
      pathT.push(path.getTangentAt(u));
    }
  }
  const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
    const f = clamp(s / PATH_L) * SAMPLES,
      i = Math.min(SAMPLES - 1, Math.floor(f)),
      k = f - i;
    op.lerpVectors(pathP[i]!, pathP[i + 1]!, k);
    ot.lerpVectors(pathT[i]!, pathT[i + 1]!, k).normalize();
  };

  /* ---------- cards ---------- */
  const CARD_W = 2.1,
    CARD_H = 1.32,
    GAP = 0.03,
    STEP = CARD_W + GAP,
    NX = 28,
    NY = 3;
  const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const fs = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;
  type Card = {
    i: number;
    item: RibbonItem;
    v: HTMLVideoElement | null;
    tex: THREE.Texture;
    geo: THREE.PlaneGeometry;
    mat: THREE.ShaderMaterial;
    mesh: THREE.Mesh;
    rect: ReturnType<typeof grid> | null;
  };
  const cards: Card[] = items.map((item, i) => {
    const uniforms = {
      map: { value: null as THREE.Texture | null },
      cover: { value: new THREE.Vector2(1, 1) },
      aspect: { value: CARD_W / CARD_H },
      ready: { value: 0 },
      radius: { value: 0.018 },
    };
    const setCover = (va: number) => {
      const ca = CARD_W / CARD_H;
      uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
      uniforms.ready.value = 1;
    };
    let v: HTMLVideoElement | null = null;
    let tex: THREE.Texture;
    if (item.video) {
      v = document.createElement('video');
      Object.assign(v, { crossOrigin: 'anonymous', muted: true, loop: true, playsInline: true, preload: 'auto', src: item.video });
      v.setAttribute('playsinline', '');
      v.setAttribute('muted', '');
      tex = new THREE.VideoTexture(v);
      const vid = v;
      vid.addEventListener('loadeddata', () => setCover(vid.videoWidth / vid.videoHeight));
    } else if (item.image) {
      // Site could not be recorded: its screenshot on the same shader (ready=1 once loaded).
      const img = new Image();
      img.decoding = 'async';
      tex = new THREE.Texture(img);
      img.onload = () => {
        tex.needsUpdate = true;
        setCover(img.naturalWidth / img.naturalHeight);
      };
      img.src = item.image;
    } else {
      tex = placeholderTexture(item, setCover);
    }
    tex.colorSpace = THREE.NoColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    uniforms.map.value = tex;
    const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
    const mat = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, side: THREE.DoubleSide, uniforms });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { i, item, v, tex, geo, mat, mesh, rect: null };
  });

  /* ---------- layout ---------- */
  const GZ = 8;
  let W = 1,
    H = 1,
    asp = 1,
    cols = 3,
    rows = 2,
    tanH = 0.3153;
  function resize() {
    W = els.stage.clientWidth;
    H = els.stage.clientHeight;
    asp = W / H;
    renderer.setPixelRatio(Math.min(devicePixelRatio, W < 760 ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = asp;
    camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
    camera.updateProjectionMatrix();
    tanH = Math.tan((camera.fov * Math.PI) / 360);
    cols = asp < 0.9 ? 2 : 3;
    rows = asp < 0.9 ? 3 : 2;
  }
  function grid(i: number) {
    const vh = 2 * GZ * tanH,
      vw = vh * asp,
      gw = vw * (cols === 3 ? 0.74 : 0.88),
      gap = gw * 0.017;
    const cw = (gw - gap * (cols - 1)) / cols,
      ch = cw / (CARD_W / CARD_H),
      gh = ch * rows + gap * 1.6 * (rows - 1);
    const c = i % cols,
      r = Math.floor(i / cols);
    return { x: -gw / 2 + cw / 2 + c * (cw + gap), y: gh / 2 - ch / 2 - r * (ch + gap * 1.6), w: cw, h: ch, vw, vh, c, r };
  }
  const onResize = () => resize();
  addEventListener('resize', onResize);
  resize();
  buildPath();

  /* ---------- scroll (progress through this section's sticky track) ---------- */
  let target = 0,
    p = 0;
  const frozen = false;
  const readScroll = () => {
    const r = els.track.getBoundingClientRect();
    target = clamp(-r.top / (els.track.offsetHeight - innerHeight));
  };
  addEventListener('scroll', readScroll, { passive: true });
  readScroll();
  p = target;

  /* ---------- pose ---------- */
  const op = new THREE.Vector3(),
    ot = new THREE.Vector3(),
    up = new THREE.Vector3(),
    Y = new THREE.Vector3(0, 1, 0),
    vp = new THREE.Vector3();
  function poseRibbon(c: Card, head: number) {
    const pos = c.geo.attributes.position!,
      centre = head - c.i * STEP;
    for (let iy = 0; iy <= NY; iy++)
      for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix,
          lu = ix / NX - 0.5,
          lv = 0.5 - iy / NY;
        at(centre + lu * CARD_W, op, ot);
        // keep the sheet upright, leaning a little into the turn
        up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
        vp.copy(op).addScaledVector(up, lv * CARD_H);
        pos.setXYZ(k, vp.x, vp.y, vp.z);
      }
    pos.needsUpdate = true;
  }
  function poseGrid(c: Card, q: number) {
    const g = grid(c.i),
      pos = c.geo.attributes.position!;
    const dx = (g.c - (cols - 1) / 2) * 1.2 + (cols === 3 && g.c === 1 ? 0 : 0),
      dy = g.r < rows / 2 ? 1 : -1;
    const ox = dx * g.vw * 0.62 * (1 - q),
      oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - q),
      tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy;
    const cs = Math.cos(tilt),
      sn = Math.sin(tilt);
    for (let iy = 0; iy <= NY; iy++)
      for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix,
          x = (ix / NX - 0.5) * g.w,
          y = (0.5 - iy / NY) * g.h;
        pos.setXYZ(k, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs, -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI));
      }
    pos.needsUpdate = true;
    c.rect = g;
  }

  const RIB_A = 0.14,
    RIB_B = 0.63;
  function render() {
    const pp = p;
    // headline runs right across the page in opposite directions
    const rise = 1 - out(span(pp, 0, 0.12));
    const run = mix(-50, 76, span(pp, 0, 0.58));
    els.l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
    els.l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
    const capA = 1 - span(pp, 0.52, 0.57);
    els.cap.style.opacity = String(capA);
    els.cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
    const intro = 1 - span(pp, 0, 0.05);
    for (const el of [els.hint, els.cross, els.glow]) el.style.opacity = String(intro);
    els.hint.style.pointerEvents = intro > 0.5 ? 'auto' : 'none';
    els.rule.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
    els.rule.style.top = '50%';
    // ribbon, then the grid
    const pr = span(pp, RIB_A, RIB_B),
      head = mix(0, PATH_L + cards.length * STEP, pr);
    for (const c of cards) {
      const s = head - c.i * STEP,
        end = PATH_L - CARD_W;
      if (s < end) {
        c.mesh.visible = s > CARD_W;
        c.rect = null;
        if (c.mesh.visible) poseRibbon(c, head);
      } else if (c.i < cols * rows) {
        // each card flies to its slot the moment it leaves the rail
        const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP)),
          q = out(span(pp, st, st + 0.13));
        c.mesh.visible = q > 0.001;
        if (c.mesh.visible) poseGrid(c, q);
      } else {
        c.mesh.visible = false;
        c.rect = null;
      }
    }
    renderer.render(scene, camera);
  }

  /* ---------- hover + click ---------- */
  const hitTest = (e: PointerEvent | MouseEvent) => {
    if (p <= 0.86) return null;
    const r = els.stage.getBoundingClientRect();
    const nx = (e.clientX - r.left) / W - 0.5,
      ny = 0.5 - (e.clientY - r.top) / H;
    let hit: Card | null = null;
    for (const c of cards) {
      const g = c.rect;
      if (!g) continue;
      const x = nx * g.vw,
        y = ny * g.vh;
      if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) hit = c;
    }
    return hit;
  };
  const onMove = (e: PointerEvent) => {
    const hit = hitTest(e);
    els.name.style.opacity = hit ? '1' : '0';
    els.stage.style.cursor = hit ? 'pointer' : '';
    if (hit) {
      const r = els.stage.getBoundingClientRect();
      els.name.textContent = hit.item.title;
      els.name.style.transform = `translate(${e.clientX - r.left + 14}px,${e.clientY - r.top + 16}px)`;
    }
  };
  const onClick = (e: MouseEvent) => {
    const hit = hitTest(e);
    if (hit) opts.onOpen(hit.item.slug);
  };
  els.stage.addEventListener('pointermove', onMove);
  els.stage.addEventListener('click', onClick);

  /* ---------- loop (runs only while the section is on screen) ---------- */
  let raf = 0,
    running = false;
  function loop() {
    if (!frozen) {
      p += (target - p) * 0.09;
      if (Math.abs(target - p) < 0.00005) p = target;
      for (const c of cards) {
        if (!c.v) continue;
        if (c.mesh.visible && c.v.paused) c.v.play().catch(() => {});
        else if (!c.mesh.visible && !c.v.paused) c.v.pause();
      }
      render();
    }
    raf = requestAnimationFrame(loop);
  }
  const start = () => {
    if (running) return;
    running = true;
    readScroll();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
    for (const c of cards) c.v?.pause();
  };
  const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop()));
  io.observe(els.track);
  render();

  return {
    dispose() {
      stop();
      io.disconnect();
      removeEventListener('resize', onResize);
      removeEventListener('scroll', readScroll);
      els.stage.removeEventListener('pointermove', onMove);
      els.stage.removeEventListener('click', onClick);
      for (const c of cards) {
        c.v?.pause();
        if (c.v) c.v.removeAttribute('src');
        c.tex.dispose();
        c.geo.dispose();
        c.mat.dispose();
      }
      renderer.dispose();
    },
  };
}
