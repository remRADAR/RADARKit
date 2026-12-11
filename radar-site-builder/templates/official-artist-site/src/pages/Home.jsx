import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { artist } from '../content/artist.js';
import { nav } from '../content/site.js';
import { soloReleases } from '../content/releases.js';
import {
  CARD_H,
  CARD_W,
  FOV,
  GZ,
  NX,
  NY,
  RIB_A,
  RIB_B,
  RIBBON_CARDS,
  STEP,
  clamp,
  computeCameraFov,
  computeGridSlot,
  ease,
  gridDimensions,
  mix,
  out,
  sampleRibbonPoint,
  span,
} from '../lib/ribbonMath.js';
import {
  ArrowIcon,
  ArrowLeftIcon,
  CloseIcon,
  ExternalIcon,
  MenuIcon,
} from '../components/Icons.jsx';

const SAMPLES = 1200;

function detectSoftwareGl() {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

const VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS = `uniform sampler2D map;uniform sampler2D posterMap;uniform vec2 cover;uniform vec2 posterCover;uniform float aspect,ready,videoReady,radius,focusY;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  float cyPoster=clamp(focusY,posterCover.y*.5,1.-posterCover.y*.5);
  vec2 posterUv=(uv-.5)*posterCover+vec2(.5,cyPoster);
  float cyMain=clamp(focusY,cover.y*.5,1.-cover.y*.5);
  vec2 mainUv=(uv-.5)*cover+vec2(.5,cyMain);
  vec3 posterCol=texture2D(posterMap,posterUv).rgb;
  vec3 mainCol=texture2D(map,mainUv).rgb;
  vec3 media=mix(posterCol,mainCol,videoReady);
  vec3 c=mix(vec3(.075),media,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;

const CHECKPOINTS = [0, 0.34, 1];

export default function Home() {
  const navigate = useNavigate();
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const l1Ref = useRef(null);
  const l2Ref = useRef(null);
  const capRef = useRef(null);
  const latestRef = useRef(null);
  const hintRef = useRef(null);
  const pagerRef = useRef(null);
  const crossRef = useRef(null);
  const glowRef = useRef(null);
  const ruleRef = useRef(null);
  const nameRef = useRef(null);
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const [menuOpen, setMenuOpen] = useState(false);
  const [gridReady, setGridReady] = useState(false);
  const [aspect, setAspect] = useState(() =>
    typeof window !== 'undefined' && window.innerHeight > 0
      ? window.innerWidth / window.innerHeight
      : 16 / 9,
  );
  const [checkpointIdx, setCheckpointIdx] = useState(0);

  const featured = useMemo(
    () => soloReleases.find((r) => r.featured) ?? soloReleases[0] ?? { id: 'catalog', title: 'Portfolio archive', kind: 'Archive', year: null },
    [],
  );

  // Close menu with Escape
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Precompute accessible grid link rects whenever viewport aspect changes
  const gridSlots = useMemo(() => {
    const { cols, rows } = gridDimensions(aspect);
    const fov = computeCameraFov(aspect, FOV);
    return RIBBON_CARDS.slice(0, cols * rows).map((card, i) => ({
      card,
      slot: computeGridSlot(i, aspect, fov),
    }));
  }, [aspect]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!canvas || !stage || !track) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const isSoftwareGl = detectSoftwareGl();

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // Fallback: show settled link grid directly if WebGL is unavailable
      setGridReady(true);
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

    // Build ribbon rail
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const pt = sampleRibbonPoint(i / 160);
      pts.push(new THREE.Vector3(pt.x, pt.y, pt.z));
    }
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    path.arcLengthDivisions = 1500;
    const PATH_L = path.getLength();
    const pathP = [];
    const pathT = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      pathP.push(path.getPointAt(u));
      pathT.push(path.getTangentAt(u));
    }

    const at = (s, op, ot) => {
      const f = clamp(s / PATH_L) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const k = f - i;
      op.lerpVectors(pathP[i], pathP[i + 1], k);
      ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
    };

    const textureLoader = new THREE.TextureLoader();
    const sharedVideos = new Map();

    const getSharedVideo = (src, poster) => {
      if (sharedVideos.has(src)) return sharedVideos.get(src);
      const v = document.createElement('video');
      Object.assign(v, {
        crossOrigin: 'anonymous',
        muted: true,
        loop: true,
        playsInline: true,
        preload: 'auto',
        src,
      });
      v.setAttribute('playsinline', '');
      if (poster) v.poster = poster;
      const tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      const entry = { v, tex, ready: false, listeners: new Set(), refs: 0 };
      const onCanPlay = () => {
        if (entry.ready || !v.videoWidth || !v.videoHeight) return;
        entry.ready = true;
        renderer.initTexture(tex);
        for (const cb of entry.listeners) cb(v.videoWidth, v.videoHeight);
      };
      v.addEventListener('loadeddata', onCanPlay);
      v.addEventListener('canplay', onCanPlay);
      v.load();
      sharedVideos.set(src, entry);
      return entry;
    };

    const cards = RIBBON_CARDS.map((item, i) => {
      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      let videoEntry = null;
      let tex = null;
      let posterTex = null;
      const mat = new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: null },
          posterMap: { value: null },
          cover: { value: new THREE.Vector2(1, 1) },
          posterCover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: CARD_W / CARD_H },
          ready: { value: 0 },
          videoReady: { value: 0 },
          radius: { value: 0.018 },
          focusY: { value: item.focusY ?? 0.5 },
        },
      });

      const state = { targetReady: 0, targetVideoReady: 0 };

      const computeCover = (mediaW, mediaH, targetVec) => {
        if (!mediaW || !mediaH) return;
        const va = mediaW / mediaH;
        const ca = CARD_W / CARD_H;
        targetVec.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
      };

      if (item.kind === 'video') {
        videoEntry = getSharedVideo(item.src, item.poster);
        videoEntry.refs += 1;
        tex = videoEntry.tex;
        mat.uniforms.map.value = tex;

        if (item.poster) {
          posterTex = textureLoader.load(item.poster, (loaded) => {
            const img = loaded.image;
            if (img) {
              computeCover(img.naturalWidth || img.width, img.naturalHeight || img.height, mat.uniforms.posterCover.value);
              renderer.initTexture(loaded);
              state.targetReady = 1;
            }
          });
          posterTex.colorSpace = THREE.NoColorSpace;
          posterTex.minFilter = THREE.LinearFilter;
          posterTex.magFilter = THREE.LinearFilter;
          posterTex.generateMipmaps = false;
          mat.uniforms.posterMap.value = posterTex;
        }

        const markVideoReady = (vw, vh) => {
          computeCover(vw, vh, mat.uniforms.cover.value);
          state.targetReady = 1;
          state.targetVideoReady = 1;
        };
        if (videoEntry.ready) markVideoReady(videoEntry.v.videoWidth, videoEntry.v.videoHeight);
        else videoEntry.listeners.add(markVideoReady);
      } else {
        tex = textureLoader.load(item.src, (loaded) => {
          const img = loaded.image;
          const finishLoad = () => {
            if (disposed) return;
            computeCover(img.naturalWidth || img.width, img.naturalHeight || img.height, mat.uniforms.cover.value);
            computeCover(img.naturalWidth || img.width, img.naturalHeight || img.height, mat.uniforms.posterCover.value);
            renderer.initTexture(loaded);
            state.targetReady = 1;
            state.targetVideoReady = 1;
          };
          if (img && typeof img.decode === 'function') img.decode().then(finishLoad, finishLoad);
          else if (img) finishLoad();
        });
        tex.colorSpace = THREE.NoColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        mat.uniforms.map.value = tex;
        mat.uniforms.posterMap.value = tex;
      }

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return {
        i,
        item,
        v: videoEntry?.v ?? null,
        videoEntry,
        tex,
        posterTex,
        geo,
        mat,
        mesh,
        rect: null,
        state,
      };
    });

    let W = 1;
    let H = 1;
    let asp = 1;
    let cols = 3;
    let rows = 2;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight || 1;
      asp = W / H;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov = computeCameraFov(asp, FOV);
      camera.updateProjectionMatrix();
      const dims = gridDimensions(asp);
      cols = dims.cols;
      rows = dims.rows;
      setAspect(asp);
    };
    resize();
    window.addEventListener('resize', resize);

    let target = reducedMotion ? 1 : 0;
    let p = reducedMotion ? 1 : 0;
    let lastGridReady = false;
    let contextLost = false;
    let frameId = 0;
    let disposed = false;

    const readScroll = () => {
      if (reducedMotion) {
        target = 1;
        return;
      }
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      target = clamp(window.scrollY / maxScroll);
      if (target < 0.16) setCheckpointIdx(0);
      else if (target < 0.72) setCheckpointIdx(1);
      else setCheckpointIdx(2);
    };
    window.addEventListener('scroll', readScroll, { passive: true });
    readScroll();

    // Scratch vectors outside render loop (zero GC)
    const op = new THREE.Vector3();
    const ot = new THREE.Vector3();
    const up = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const vp = new THREE.Vector3();

    const poseRibbon = (c, head) => {
      const pos = c.geo.attributes.position;
      const centre = head - c.i * STEP;
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const lu = ix / NX - 0.5;
          const lv = 0.5 - iy / NY;
          at(centre + lu * CARD_W, op, ot);
          up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
          vp.copy(op).addScaledVector(up, lv * CARD_H);
          pos.setXYZ(k, vp.x, vp.y, vp.z);
        }
      }
      pos.needsUpdate = true;
    };

    const poseGrid = (c, q) => {
      const g = computeGridSlot(c.i, asp, camera.fov);
      const pos = c.geo.attributes.position;
      const dx = (g.c - (cols - 1) / 2) * 1.2;
      const dy = g.r < rows / 2 ? 1 : -1;
      const ox = dx * g.vw * 0.62 * (1 - q);
      const oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - q);
      const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy;
      const cs = Math.cos(tilt);
      const sn = Math.sin(tilt);
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const x = (ix / NX - 0.5) * g.w;
          const y = (0.5 - iy / NY) * g.h;
          pos.setXYZ(
            k,
            g.x + ox + x * cs - y * sn,
            g.y + oy + x * sn + y * cs,
            -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI),
          );
        }
      }
      pos.needsUpdate = true;
      c.rect = g;
    };

    const renderScene = () => {
      if (contextLost) return;
      const pp = p;
      const rise = 1 - out(span(pp, 0, 0.12));
      const run = mix(-50, 76, span(pp, 0, 0.58));

      const hlOpacity = 1 - span(pp, 0.56, 0.64);
      if (l1Ref.current) {
        l1Ref.current.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
        l1Ref.current.style.opacity = String(hlOpacity);
      }
      if (l2Ref.current) {
        l2Ref.current.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
        l2Ref.current.style.opacity = String(hlOpacity);
      }

      const capA = 1 - span(pp, 0.52, 0.57);
      if (capRef.current) {
        capRef.current.style.opacity = String(capA);
        capRef.current.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
      }

      const intro = 1 - span(pp, 0, 0.05);
      for (const el of [hintRef.current, pagerRef.current, crossRef.current, glowRef.current]) {
        if (el) {
          el.style.opacity = String(intro);
          el.style.pointerEvents = intro < 0.05 ? 'none' : '';
        }
      }

      if (ruleRef.current) {
        ruleRef.current.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
        ruleRef.current.style.top = '50%';
      }

      if (latestRef.current) {
        const latestA = span(pp, 0.58, 0.74) * (1 - span(pp, 0.9, 1));
        latestRef.current.style.opacity = String(latestA);
        latestRef.current.style.transform = `translate3d(-50%,${(1 - latestA) * 18}px,0)`;
        latestRef.current.style.pointerEvents = latestA > 0.05 ? 'auto' : 'none';
      }

      const pr = span(pp, RIB_A, RIB_B);
      const head = mix(0, PATH_L + cards.length * STEP, pr);
      for (const c of cards) {
        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W;
        if (s < end) {
          c.mesh.visible = s > CARD_W;
          c.rect = null;
          if (c.mesh.visible) poseRibbon(c, head);
        } else if (c.i < cols * rows) {
          const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP));
          const q = out(span(pp, st, st + 0.13));
          c.mesh.visible = q > 0.001;
          if (c.mesh.visible) poseGrid(c, q);
        } else {
          c.mesh.visible = false;
          c.rect = null;
        }
      }

      const readyNow = pp >= 0.86;
      if (readyNow !== lastGridReady) {
        lastGridReady = readyNow;
        setGridReady(readyNow);
      }

      stage.dataset.scrollProgress = pp.toFixed(3);
      stage.dataset.gridReady = readyNow ? 'true' : 'false';
      renderer.render(scene, camera);
    };

    const hitTest = (clientX, clientY) => {
      if (p <= 0.86) return null;
      const nx = clientX / W - 0.5;
      const ny = 0.5 - clientY / H;
      for (const c of cards) {
        const g = c.rect;
        if (!g) continue;
        const x = nx * g.vw;
        const y = ny * g.vh;
        if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
          return c;
        }
      }
      return null;
    };

    const onPointerMove = (e) => {
      const hit = hitTest(e.clientX, e.clientY);
      const nameEl = nameRef.current;
      if (nameEl) {
        nameEl.style.opacity = hit ? '1' : '0';
        if (hit) {
          nameEl.textContent = `${hit.item.title} · ${hit.item.section} →`;
          nameEl.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 16}px)`;
        }
      }
      stage.style.cursor = hit ? 'pointer' : '';
    };

    const onPointerLeave = () => {
      if (nameRef.current) nameRef.current.style.opacity = '0';
      stage.style.cursor = '';
    };

    const onStageClick = (e) => {
      if (e.target.closest('a, button')) return;
      const hit = hitTest(e.clientX, e.clientY);
      if (hit) navigateRef.current(hit.item.to);
    };

    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerleave', onPointerLeave);
    stage.addEventListener('click', onStageClick);

    const onContextLost = (e) => {
      e.preventDefault();
      contextLost = true;
      setGridReady(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      renderScene();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const afterDraw = (cb) => {
      if (disposed) return;
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      if (reducedMotion) {
        p = target;
      } else {
        p += (target - p) * 0.09;
        if (Math.abs(target - p) < 0.00005) p = target;
      }

      for (const c of cards) {
        c.mat.uniforms.ready.value += (c.state.targetReady - c.mat.uniforms.ready.value) * (reducedMotion ? 1 : 0.16);
        c.mat.uniforms.videoReady.value += (c.state.targetVideoReady - c.mat.uniforms.videoReady.value) * (reducedMotion ? 1 : 0.14);
      }

      for (const entry of sharedVideos.values()) {
        const anyVisible = cards.some((c) => c.videoEntry === entry && c.mesh.visible);
        if (anyVisible && entry.v.paused) entry.v.play().catch(() => {});
        else if (!anyVisible && !entry.v.paused) entry.v.pause();
      }

      renderScene();
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScroll);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('click', onStageClick);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      for (const entry of sharedVideos.values()) {
        entry.v.pause();
        entry.v.removeAttribute('src');
        entry.v.load();
        entry.tex.dispose();
      }
      for (const c of cards) {
        if (!c.videoEntry) c.tex?.dispose();
        c.posterTex?.dispose();
        c.geo?.dispose();
        c.mat?.dispose();
      }
      renderer.dispose();
    };
  }, []);

  const jumpToCheckpoint = (delta) => {
    const nextIdx = clamp(checkpointIdx + delta, 0, CHECKPOINTS.length - 1);
    setCheckpointIdx(nextIdx);
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: CHECKPOINTS[nextIdx] * maxScroll, behavior: 'smooth' });
  };

  return (
    <main id="main">
      <div id="track" ref={trackRef}>
        <section
          className="stage"
          id="stage"
          ref={stageRef}
          data-testid="vante-stage"
        >
          <h1 aria-label={artist.displayName}>
            <div className="hl" id="l1" ref={l1Ref} aria-hidden="true">
              <span>CHUDY</span>
            </div>
            <div className="hl" id="l2" ref={l2Ref} aria-hidden="true">
              <span>ALMEIDA</span>
            </div>
          </h1>

          <div id="cap" ref={capRef}>
            Sound, rhythm &amp; motion from Maputo.
          </div>

          <div id="glow" ref={glowRef} />
          <div id="cross" ref={crossRef}>
            <i>+</i>
          </div>
          <div id="rule" ref={ruleRef} />

          <Link className="home-latest" ref={latestRef} to="/latest" aria-label={`Open latest release: ${featured.title}`}>
            <span className="home-latest__meta">Latest release · {featured.kind} · {featured.year ?? 'Undated'}</span>
            <strong>{featured.title}</strong>
            <span className="home-latest__action">Open release panel <ArrowIcon width="13" height="13" /></span>
          </Link>

          <canvas id="gl" ref={canvasRef} data-testid="ribbon-canvas" />

          <div
            className={`vante-grid-links${gridReady ? ' is-ready' : ''}`}
            aria-label="Featured portfolio sections"
          >
            {gridSlots.map(({ card, slot }) => (
              <Link
                key={card.id}
                to={card.to}
                className="vante-grid-link"
                tabIndex={gridReady ? 0 : -1}
                aria-label={`${card.title} — go to ${card.section}`}
                style={{
                  left: `${slot.leftPct}%`,
                  top: `${slot.topPct}%`,
                  width: `${slot.widthPct}%`,
                  height: `${slot.heightPct}%`,
                }}
              >
                <span className="vante-grid-link__meta">
                  <span>
                    {card.indexLabel} / {card.section}
                  </span>
                  <ExternalIcon width="11" height="11" />
                </span>
              </Link>
            ))}
          </div>

          <Link id="hint" ref={hintRef} to="/latest">
            <span>{featured.title.toUpperCase()} EP</span>
            <ArrowIcon width="13" height="13" />
          </Link>

          <header className="top">
            <Link className="logo" to="/" aria-label={`${artist.displayName} — home`}>
              {artist.displayName}
            </Link>

            <div id="pager" ref={pagerRef} aria-label="Scroll stage controls">
              <button
                type="button"
                aria-label="Previous stage"
                disabled={checkpointIdx === 0}
                onClick={() => jumpToCheckpoint(-1)}
              >
                <ArrowLeftIcon width="13" height="13" />
              </button>
              <button
                type="button"
                aria-label="Next stage"
                disabled={checkpointIdx === CHECKPOINTS.length - 1}
                onClick={() => jumpToCheckpoint(1)}
              >
                <ArrowIcon width="13" height="13" />
              </button>
            </div>

            <nav className="acts" aria-label="Primary actions">
              <Link className="acts__primary" to="/artist#contact">
                Let&apos;s Talk
              </Link>
              <button
                type="button"
                className="acts__menu"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="vante-menu-overlay"
                onClick={() => setMenuOpen(true)}
              >
                <span>Menu</span>
                <MenuIcon width="14" height="14" />
              </button>
            </nav>
          </header>

          <footer className="bot">
            <p>
              Marrabenta, Afrobeat and Amapiano — music, visuals and press gathered in one live
              archive.
            </p>
            <div className="mid" aria-label="Portfolio sections">
              <Link to="/catalog">CATALOG</Link>
              <s>/</s>
              <Link to="/media">MEDIA</Link>
              <s>/</s>
              <Link to="/press">PRESS</Link>
              <s>/</s>
              <Link to="/artist">ARTIST</Link>
            </div>
            <Link className="r" to="/media">
              VIEW SHOWREEL
            </Link>
          </footer>

          <div id="name" ref={nameRef} aria-hidden="true" />
        </section>
      </div>

      {menuOpen && (
        <div
          id="vante-menu-overlay"
          className="vante-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio navigation"
        >
          <div className="vante-menu__top">
            <Link className="logo" to="/" onClick={() => setMenuOpen(false)}>
              {artist.displayName}
            </Link>
            <div className="acts">
              <button type="button" className="acts__menu" onClick={() => setMenuOpen(false)}>
                <span>Close</span>
                <CloseIcon width="13" height="13" />
              </button>
            </div>
          </div>

          <div className="vante-menu__body">
            <nav className="vante-menu__nav" aria-label="Full portfolio menu">
              {nav.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="vante-menu__link"
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{item.index}</span>
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="vante-menu__aside">
              <div>
                <p className="vante-menu__group-label">Featured release</p>
                <Link
                  to="/latest"
                  className="vante-menu__featured"
                  onClick={() => setMenuOpen(false)}
                >
                  <img
                    src="/media/promo/image-5.jpg"
                    alt={`${featured.title} promotional portrait`}
                  />
                  <div>
                    <strong>{featured.title}</strong>
                    <small>
                      {featured.kind} · {featured.year} · {featured.trackCount} tracks
                    </small>
                  </div>
                </Link>
              </div>

              <div>
                <p className="vante-menu__group-label">Official platforms</p>
                <div className="vante-menu__socials">
                  {artist.profileLinks.map((profile) => (
                    <a
                      key={profile.id}
                      href={profile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{profile.label}</span>
                      <ExternalIcon width="11" height="11" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="vante-menu__foot">
            <span>{artist.originLine}</span>
            <span>Management: {artist.contact.management}</span>
          </div>
        </div>
      )}
    </main>
  );
}
