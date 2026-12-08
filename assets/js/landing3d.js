// The Fashion Desk — Cinematic 3D Luxury Atelier & Password Gate

import { api, toast } from './core/api.js';

let animFrameId = null;
let isLandingActive = true;

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

function initAtelierExperience() {
  const landing = document.getElementById('fv-landing');
  const canvas = document.getElementById('fv-landing-canvas');
  const fallback = document.getElementById('fv-landing-fallback');
  const badge = document.getElementById('fv-3d-status-badge');
  const card = document.getElementById('fv-landing-card');

  const lockPanel = document.getElementById('fv-lock-panel');
  const welcomePanel = document.getElementById('fv-welcome-panel');
  const lockForm = document.getElementById('fv-lock-form');
  const lockInput = document.getElementById('fv-lock-password');
  const lockErr = document.getElementById('fv-lock-error');
  const togglePassBtn = document.getElementById('fv-lock-toggle-vis');
  const appShell = document.getElementById('fv-app-shell');

  if (!landing || !canvas) return;

  const isAuthInitial = window.__FV_AUTHENTICATED === true;
  if (isAuthInitial && sessionStorage.getItem('fv_entered_studio') === '1') {
    landing.classList.add('fv-landing-hidden');
    appShell?.classList.remove('d-none');
    isLandingActive = false;
  } else if (isAuthInitial) {
    lockPanel?.classList.add('d-none');
    welcomePanel?.classList.remove('d-none');
    appShell?.classList.remove('d-none');
  } else if (document.querySelector('meta[name="fv-runtime"]')?.getAttribute('content') === 'vercel') {
    api.get('api/auth.php').then((res) => {
      if (res?.authenticated) {
        window.__FV_AUTHENTICATED = true;
        lockPanel?.classList.add('d-none');
        welcomePanel?.classList.remove('d-none');
        appShell?.classList.remove('d-none');
        if (sessionStorage.getItem('fv_entered_studio') === '1') {
          landing.classList.add('fv-landing-hidden');
          isLandingActive = false;
          if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }
          startAmbientBg();
        }
        window.dispatchEvent(new CustomEvent('fv:unlocked'));
      }
    }).catch(() => {});
  }

  // Show/hide password toggle
  togglePassBtn?.addEventListener('click', () => {
    const isPwd = lockInput.type === 'password';
    lockInput.type = isPwd ? 'text' : 'password';
    togglePassBtn.setAttribute('aria-pressed', String(isPwd));
  });

  // Password Gate Submit
  lockForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pwd = lockInput.value;
    if (!pwd) return;
    lockErr.classList.add('d-none');
    try {
      await api.post('api/auth.php', { action: 'login', password: pwd });
      window.__FV_AUTHENTICATED = true;
      lockInput.value = '';
      lockPanel?.classList.add('d-none');
      welcomePanel?.classList.remove('d-none');
      appShell?.classList.remove('d-none');
      window.dispatchEvent(new CustomEvent('fv:unlocked'));
      toast('Atelier unlocked. Welcome back, Deepanshi.');
    } catch (err) {
      lockErr.textContent = err.message || 'Incorrect passcode.';
      lockErr.classList.remove('d-none');
      card?.classList.remove('fv-shake');
      void card?.offsetWidth;
      card?.classList.add('fv-shake');
      lockInput.focus();
      lockInput.select();
    }
  });

  const enterBtn = document.getElementById('fv-enter-workspace');
  const illusBtn = document.getElementById('fv-enter-illustration');
  const reopenBtn = document.getElementById('fv-reopen-3d-btn');
  const lockStudioBtn = document.getElementById('fv-lock-studio-btn');
  const lockFromWelcomeBtn = document.getElementById('fv-lock-from-welcome');

  const hideLanding = (targetRoute) => {
    if (!window.__FV_AUTHENTICATED) return;
    sessionStorage.setItem('fv_entered_studio', '1');
    landing.classList.add('fv-landing-hidden');
    isLandingActive = false;
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    startAmbientBg();
    if (targetRoute) {
      window.location.hash = '#' + targetRoute;
    }
  };

  const lockStudio = async () => {
    try {
      await api.post('api/auth.php', { action: 'logout' });
    } catch { /* ignore */ }
    window.__FV_AUTHENTICATED = false;
    sessionStorage.removeItem('fv_entered_studio');
    welcomePanel?.classList.add('d-none');
    lockPanel?.classList.remove('d-none');
    appShell?.classList.add('d-none');
    landing.classList.remove('fv-landing-hidden');
    stopAmbientBg();
    isLandingActive = true;
    startLoop();
    setTimeout(() => lockInput?.focus(), 200);
  };

  enterBtn?.addEventListener('click', () => hideLanding('dashboard'));
  illusBtn?.addEventListener('click', () => hideLanding('illustrations'));
  lockStudioBtn?.addEventListener('click', lockStudio);
  lockFromWelcomeBtn?.addEventListener('click', lockStudio);
  reopenBtn?.addEventListener('click', () => {
    sessionStorage.removeItem('fv_entered_studio');
    lockPanel?.classList.add('d-none');
    welcomePanel?.classList.remove('d-none');
    landing.classList.remove('fv-landing-hidden');
    stopAmbientBg();
    isLandingActive = true;
    startLoop();
  });

  // Lightweight Ambient 3D Workspace Backdrop (runs only when inside workspace)
  let ambientFrameId = null;
  let ambientRunning = false;
  let ambientScene = null;
  let ambientCamera = null;
  let ambientRenderer = null;
  let ambientRibbon = null;
  let ambientRibbonBaseZ = null;
  let ambientDust = null;

  function initAmbientBg() {
    const bgCanvas = document.getElementById('fv-workspace-bg-canvas');
    if (!bgCanvas || !window.THREE || !hasWebGL() || ambientRenderer) return;
    const T = window.THREE;
    ambientScene = new T.Scene();
    ambientCamera = new T.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 50);
    ambientCamera.position.set(0, 0, 7);

    ambientRenderer = new T.WebGLRenderer({ canvas: bgCanvas, antialias: false, alpha: true, powerPreference: 'low-power' });
    ambientRenderer.setPixelRatio(1);
    ambientRenderer.setSize(window.innerWidth, window.innerHeight);

    ambientScene.add(new T.AmbientLight(0xffe6c2, 1.0));
    const pLight = new T.PointLight(0xd4af72, 2.0, 20);
    pLight.position.set(3, 2, 4);
    ambientScene.add(pLight);

    // Soft distant silk ribbon wave
    const rGeo = new T.PlaneGeometry(11, 1.4, 28, 3);
    const rMat = new T.MeshStandardMaterial({
      color: 0xd4af72,
      roughness: 0.45,
      metalness: 0.35,
      transparent: true,
      opacity: 0.14,
      side: T.DoubleSide,
    });
    ambientRibbon = new T.Mesh(rGeo, rMat);
    ambientRibbon.rotation.set(0.35, 0, -0.22);
    ambientRibbon.position.set(1.2, 0.4, -1.5);
    ambientScene.add(ambientRibbon);
    const pos = rGeo.attributes.position;
    ambientRibbonBaseZ = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) ambientRibbonBaseZ[i] = pos.getZ(i);

    // 90 gentle floating gold motes
    const dCount = 90;
    const dGeo = new T.BufferGeometry();
    const dArr = new Float32Array(dCount * 3);
    for (let i = 0; i < dCount; i++) {
      dArr[i * 3] = (Math.random() - 0.5) * 14;
      dArr[i * 3 + 1] = (Math.random() - 0.5) * 9;
      dArr[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    dGeo.setAttribute('position', new T.BufferAttribute(dArr, 3));
    ambientDust = new T.Points(dGeo, new T.PointsMaterial({ color: 0xd4af72, size: 0.045, transparent: true, opacity: 0.45 }));
    ambientScene.add(ambientDust);

    window.addEventListener('resize', () => {
      if (!ambientRenderer || !ambientCamera) return;
      ambientCamera.aspect = window.innerWidth / window.innerHeight;
      ambientCamera.updateProjectionMatrix();
      ambientRenderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  function startAmbientBg() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    initAmbientBg();
    if (!ambientRenderer || ambientRunning) return;
    ambientRunning = true;
    const clk = new window.THREE.Clock();
    const tick = () => {
      if (!ambientRunning || document.hidden) {
        ambientFrameId = null;
        return;
      }
      ambientFrameId = requestAnimationFrame(tick);
      const t = clk.getElapsedTime();
      if (ambientRibbon && ambientRibbonBaseZ) {
        const pos = ambientRibbon.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          pos.setZ(i, ambientRibbonBaseZ[i] + Math.sin(pos.getX(i) * 0.8 + t * 0.7) * 0.45);
        }
        pos.needsUpdate = true;
      }
      if (ambientDust) {
        ambientDust.rotation.y = t * 0.025;
      }
      ambientRenderer.render(ambientScene, ambientCamera);
    };
    tick();
  }

  function stopAmbientBg() {
    ambientRunning = false;
    if (ambientFrameId) {
      cancelAnimationFrame(ambientFrameId);
      ambientFrameId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !isLandingActive && window.__FV_AUTHENTICATED) {
      startAmbientBg();
    }
  });

  if (!isLandingActive && window.__FV_AUTHENTICATED) {
    startAmbientBg();
  }

  // WebGL 2D Fallback
  if (!window.THREE || !hasWebGL()) {
    canvas.classList.add('d-none');
    fallback?.classList.remove('d-none');
    if (badge) badge.textContent = '2D Atelier Mode (WebGL Unavailable)';
    return;
  }

  // =========================================================
  // THREE.JS LUXURY COUTURE ATELIER SCENE
  // =========================================================
  const THREE = window.THREE;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x161310, 0.045);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.9, 9.5); // Cinematic glide-in from 9.5 -> 7.1

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  // Dramatic Atelier Lighting Rig
  scene.add(new THREE.AmbientLight(0xfff1df, 0.75));

  const keySpot = new THREE.SpotLight(0xffe6c2, 3.8, 22, Math.PI / 4.5, 0.55, 1.2);
  keySpot.position.set(3.2, 6.2, 4.5);
  scene.add(keySpot);

  const roseRim = new THREE.PointLight(0xd98a93, 2.6, 16);
  roseRim.position.set(-2.5, 2.2, 2.2);
  scene.add(roseRim);

  const goldBounce = new THREE.PointLight(0xd4af72, 1.8, 12);
  goldBounce.position.set(1.8, -1.7, 2.5);
  scene.add(goldBounce);

  // Sculptural Atelier Group (right-of-center on desktop)
  const atelierGroup = new THREE.Group();
  atelierGroup.position.set(1.85, -0.35, 0);
  scene.add(atelierGroup);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af72,
    roughness: 0.22,
    metalness: 0.88,
  });

  // 1. Tiered Circular Runway Podium + Brass Inlay Rings
  const podiumTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.88, 0.14, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.25, metalness: 0.45 })
  );
  podiumTop.position.y = -2.05;
  atelierGroup.add(podiumTop);

  const podiumBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.28, 0.12, 48),
    new THREE.MeshStandardMaterial({ color: 0x13110f, roughness: 0.35, metalness: 0.3 })
  );
  podiumBase.position.y = -2.18;
  atelierGroup.add(podiumBase);

  const podiumTrim = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.018, 12, 64), goldMat);
  podiumTrim.rotation.x = Math.PI / 2;
  podiumTrim.position.y = -1.98;
  atelierGroup.add(podiumTrim);

  // Soft Volumetric Spotlight Cone
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xf4dec0,
    transparent: true,
    opacity: 0.055,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(2.1, 6.2, 32, 1, true), beamMat);
  beamCone.position.y = 1.05;
  atelierGroup.add(beamCone);

  // 2. Couture Bodice & Neck Finial
  const bodiceProfile = [
    new THREE.Vector2(0.0, 0.12),
    new THREE.Vector2(0.32, 0.16),
    new THREE.Vector2(0.30, 0.36),
    new THREE.Vector2(0.54, 0.88),
    new THREE.Vector2(0.49, 1.18),
    new THREE.Vector2(0.17, 1.32),
    new THREE.Vector2(0.14, 1.54),
    new THREE.Vector2(0.0, 1.57),
  ];
  const bodiceMat = new THREE.MeshStandardMaterial({
    color: 0x8f4e56,
    roughness: 0.46,
    metalness: 0.18,
  });
  const bodice = new THREE.Mesh(new THREE.LatheGeometry(bodiceProfile, 36), bodiceMat);
  atelierGroup.add(bodice);

  // Gold Couture Waist Belt & Neck Choker + Finial
  const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 14, 48), goldMat);
  waistBelt.rotation.x = Math.PI / 2;
  waistBelt.position.y = 0.25;
  atelierGroup.add(waistBelt);

  const neckChoker = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.015, 10, 36), goldMat);
  neckChoker.rotation.x = Math.PI / 2;
  neckChoker.position.y = 1.35;
  atelierGroup.add(neckChoker);

  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldMat);
  finial.position.y = 1.66;
  atelierGroup.add(finial);

  // 3. Live-Animated Pleated Couture Ballgown Skirt
  const skirtGeo = new THREE.CylinderGeometry(0.31, 1.48, 2.25, 56, 16, true);
  const skirtPos = skirtGeo.attributes.position;
  const skirtBaseX = new Float32Array(skirtPos.count);
  const skirtBaseZ = new Float32Array(skirtPos.count);
  const skirtBaseY = new Float32Array(skirtPos.count);
  for (let i = 0; i < skirtPos.count; i++) {
    const x = skirtPos.getX(i);
    const y = skirtPos.getY(i);
    const z = skirtPos.getZ(i);
    const angle = Math.atan2(z, x);
    const normDown = (1.125 - y) / 2.25; // 0 at waist, 1 at hem
    const pleat = Math.sin(angle * 16) * (0.015 + 0.12 * Math.pow(normDown, 1.35));
    const r = Math.hypot(x, z);
    const nx = r > 0 ? (x / r) * (r + pleat) : x;
    const nz = r > 0 ? (z / r) * (r + pleat) : z;
    skirtPos.setXYZ(i, nx, y, nz);
    skirtBaseX[i] = nx;
    skirtBaseY[i] = y;
    skirtBaseZ[i] = nz;
  }
  skirtGeo.computeVertexNormals();

  const skirtMat = new THREE.MeshStandardMaterial({
    color: 0xf1e7d6,
    roughness: 0.34,
    metalness: 0.16,
    side: THREE.DoubleSide,
  });
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.position.y = -0.84;
  atelierGroup.add(skirt);

  // 4. Two Flowing Silk Chiffon Ribbons
  const ribbonCurves = [
    { color: 0xd4af72, radius: 1.55, yOff: 0.1, tiltX: 0.45, tiltZ: 0.35, opacity: 0.55 },
    { color: 0xc98a92, radius: 1.85, yOff: -0.25, tiltX: -0.5, tiltZ: -0.28, opacity: 0.48 },
  ];
  const ribbonMeshes = ribbonCurves.map((cfg) => {
    const rGeo = new THREE.PlaneGeometry(4.2, 0.42, 36, 4);
    const rMat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      roughness: 0.35,
      metalness: 0.25,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: cfg.opacity,
    });
    const mesh = new THREE.Mesh(rGeo, rMat);
    mesh.position.set(0, cfg.yOff, -0.3);
    mesh.rotation.set(cfg.tiltX, 0.2, cfg.tiltZ);
    atelierGroup.add(mesh);
    const pos = rGeo.attributes.position;
    const baseZ = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) baseZ[i] = pos.getZ(i);
    return { mesh, pos, baseZ, radius: cfg.radius };
  });

  // 5. Concentric Orbiting Measuring Halo Rings + Pearl Accents
  const haloGroup = new THREE.Group();
  atelierGroup.add(haloGroup);

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.014, 10, 72), goldMat);
  ring1.rotation.x = Math.PI / 2.2;
  ring1.rotation.y = 0.32;
  haloGroup.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.01, 10, 72), new THREE.MeshStandardMaterial({ color: 0xc98a92, roughness: 0.3, metalness: 0.7 }));
  ring2.rotation.x = Math.PI / 1.85;
  ring2.rotation.y = -0.45;
  haloGroup.add(ring2);

  // Orbiting Pearl Nodes
  const pearlGeo = new THREE.SphereGeometry(0.055, 14, 14);
  const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.15, metalness: 0.25 });
  const pearls = [];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(pearlGeo, pearlMat);
    haloGroup.add(p);
    pearls.push({ mesh: p, angle: (i / 6) * Math.PI * 2, radius: i % 2 === 0 ? 1.92 : 2.22, speed: i % 2 === 0 ? 0.45 : -0.35, yAmp: 0.65 });
  }

  // 6. Floating Atelier Gold Dust Particles
  const pCount = 220;
  const pGeo = new THREE.BufferGeometry();
  const pPositions = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 10;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xe6c88a, size: 0.038, transparent: true, opacity: 0.72 })
  );
  scene.add(particles);

  // Interactive Mouse Parallax, Drag-to-Spin, and Camera Presets
  let mouseX = 0;
  let mouseY = 0;
  let dragRotY = 0;
  let isDragging = false;
  let prevDragX = 0;
  let camTarget = { x: 0, y: 0.35, z: 7.1, lookY: -0.25 };

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevDragX = e.clientX;
  });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!isLandingActive) return;
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (isDragging) {
      dragRotY += (e.clientX - prevDragX) * 0.008;
      prevDragX = e.clientX;
    }
  }, { passive: true });

  document.querySelectorAll('[data-cam-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cam-preset]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.camPreset;
      if (mode === 'bodice') camTarget = { x: 0.85, y: 0.85, z: 4.9, lookY: 0.65 };
      else if (mode === 'drape') camTarget = { x: -0.45, y: -0.55, z: 5.2, lookY: -0.85 };
      else camTarget = { x: 0, y: 0.35, z: 7.1, lookY: -0.25 };
    });
  });

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    atelierGroup.position.x = window.innerWidth < 768 ? 0 : 1.85;
  };
  window.addEventListener('resize', onResize);
  onResize();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();

  function animate() {
    if (!isLandingActive) return;
    animFrameId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!reduceMotion) {
      // Smooth turntable + user drag spin
      const targetRot = dragRotY + t * 0.24 + mouseX * 0.32;
      atelierGroup.rotation.y += (targetRot - atelierGroup.rotation.y) * 0.06;

      // Subtle couture skirt hem wave ripple
      for (let i = 0; i < skirtPos.count; i++) {
        const y = skirtBaseY[i];
        const normDown = (1.125 - y) / 2.25;
        if (normDown > 0.15) {
          const wave = Math.sin(skirtBaseX[i] * 2.5 + t * 1.9) * 0.045 * normDown;
          skirtPos.setX(i, skirtBaseX[i] + wave);
          skirtPos.setZ(i, skirtBaseZ[i] + Math.cos(skirtBaseZ[i] * 2.5 + t * 1.6) * 0.045 * normDown);
        }
      }
      skirtPos.needsUpdate = true;

      // Flowing silk ribbons
      ribbonMeshes.forEach((rb, idx) => {
        for (let i = 0; i < rb.pos.count; i++) {
          const x = rb.pos.getX(i);
          rb.pos.setZ(i, rb.baseZ[i] + Math.sin(x * 1.5 + t * (1.6 + idx * 0.35)) * 0.32);
        }
        rb.pos.needsUpdate = true;
        rb.mesh.rotation.y = Math.sin(t * 0.4 + idx) * 0.25;
      });

      // Rings & Pearls
      ring1.rotation.z = t * 0.32;
      ring2.rotation.z = -t * 0.26;
      finial.rotation.y = t * 0.9;
      pearls.forEach((p) => {
        const a = p.angle + t * p.speed;
        p.mesh.position.set(Math.cos(a) * p.radius, Math.sin(a * 1.5) * p.yAmp, Math.sin(a) * p.radius);
      });

      // Floating gold dust upward drift
      const pArr = pGeo.attributes.position.array;
      for (let i = 0; i < pCount; i++) {
        pArr[i * 3 + 1] += 0.004;
        if (pArr[i * 3 + 1] > 3) pArr[i * 3 + 1] = -3;
      }
      pGeo.attributes.position.needsUpdate = true;
      particles.rotation.y = t * 0.03;

      // Smooth Camera Glide & Parallax
      camera.position.x += ((camTarget.x + mouseX * 0.35) - camera.position.x) * 0.045;
      camera.position.y += ((camTarget.y - mouseY * 0.25) - camera.position.y) * 0.045;
      camera.position.z += (camTarget.z - camera.position.z) * 0.045;
      camera.lookAt(window.innerWidth < 768 ? 0 : 0.65, camTarget.lookY, 0);
    }

    renderer.render(scene, camera);
  }

  function startLoop() {
    if (!animFrameId && isLandingActive) animate();
  }

  if (isLandingActive) startLoop();
}

document.addEventListener('DOMContentLoaded', initAtelierExperience);
