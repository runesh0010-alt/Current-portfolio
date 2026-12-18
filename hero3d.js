/**
 * Interactive 3D Digital Universe — Hero Centerpiece
 * Multi-orbital Three.js WebGL scene with adaptive particles, energy trail arcs,
 * atmospheric orbiting lights, scroll-linked depth, and graceful CSS 3D fallback.
 */

const stage = document.getElementById('hero-3d-stage');
const canvas = document.getElementById('hero-canvas');
const cssFallback = document.getElementById('hero-css-fallback');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobileViewport = window.matchMedia('(max-width: 780px)').matches;

function setupCssFallbackParallax() {
  if (!stage || !cssFallback || prefersReducedMotion) return;
  const sceneEl = cssFallback.querySelector('.kinetic-scene');
  if (!sceneEl) return;

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    sceneEl.style.setProperty('--tilt-x', `${(8 - ny * 20).toFixed(2)}deg`);
    sceneEl.style.setProperty('--tilt-y', `${(-10 + nx * 24).toFixed(2)}deg`);
  }, { passive: true });

  stage.addEventListener('pointerleave', () => {
    sceneEl.style.setProperty('--tilt-x', '8deg');
    sceneEl.style.setProperty('--tilt-y', '-10deg');
  }, { passive: true });
}

async function initHeroWebGL() {
  if (!stage || !canvas) return;

  setupCssFallbackParallax();

  const testCanvas = document.createElement('canvas');
  const hasWebGL = Boolean(
    window.WebGLRenderingContext &&
    (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
  );
  if (!hasWebGL) return;

  let THREE;
  try {
    THREE = await import('three');
  } catch {
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobileViewport,
      powerPreference: 'high-performance'
    });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 5.7);

  // Atmospheric Lighting System
  const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.55);
  scene.add(ambientLight);

  const violetLight = new THREE.PointLight(0x8b5cf6, 22, 18);
  violetLight.position.set(3.0, 2.2, 3.2);
  scene.add(violetLight);

  const cyanLight = new THREE.PointLight(0x22d3ee, 18, 18);
  cyanLight.position.set(-3.0, -2.0, 2.8);
  scene.add(cyanLight);

  const rimLight = new THREE.DirectionalLight(0x818cf8, 1.2);
  rimLight.position.set(0, 3.5, -2.5);
  scene.add(rimLight);

  // Root sculptural hierarchy
  const universeGroup = new THREE.Group();
  scene.add(universeGroup);

  const coreGroup = new THREE.Group();
  universeGroup.add(coreGroup);

  // 1. Inner Glowing Octahedron Heart
  const heartGeo = new THREE.OctahedronGeometry(0.62, 0);
  const heartMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.45
  });
  const heartMesh = new THREE.Mesh(heartGeo, heartMat);
  coreGroup.add(heartMesh);

  // 2. Faceted Obsidian-Violet Crystal Shell
  const crystalGeo = new THREE.IcosahedronGeometry(1.06, 1);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x121731,
    emissive: 0x231354,
    emissiveIntensity: 0.52,
    metalness: 0.45,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.14,
    flatShading: true
  });
  const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
  coreGroup.add(crystalMesh);

  // 3. Outer Geodesic Wireframe Lattice
  const cageGeo = new THREE.IcosahedronGeometry(1.36, 1);
  const cageMat = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6,
    wireframe: true,
    transparent: true,
    opacity: 0.28
  });
  const cageMesh = new THREE.Mesh(cageGeo, cageMat);
  coreGroup.add(cageMesh);

  // 4. Three Tilted Orbital Systems with Moons
  function createOrbitSystem(radius, tube, color, opacity, tiltX, tiltY, moonColor) {
    const ringGeo = new THREE.TorusGeometry(radius, tube, 12, 100);
    const ringMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(tiltX, tiltY, 0);

    const moonGeo = new THREE.OctahedronGeometry(0.075, 0);
    const moonMat = new THREE.MeshBasicMaterial({ color: moonColor });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(radius, 0, 0);
    ring.add(moon);

    universeGroup.add(ring);
    return { ring, ringGeo, ringMat, moonGeo, moonMat };
  }

  const orbit1 = createOrbitSystem(1.78, 0.011, 0x22d3ee, 0.48, Math.PI * 0.38, Math.PI * 0.14, 0x22d3ee);
  const orbit2 = createOrbitSystem(2.08, 0.009, 0x8b5cf6, 0.38, -Math.PI * 0.34, Math.PI * 0.26, 0xa78bfa);
  const orbit3 = createOrbitSystem(2.38, 0.007, 0x818cf8, 0.24, Math.PI * 0.16, -Math.PI * 0.42, 0xf8fafc);

  // 5. Energy Trail Ribbons (Curved spatial tubes)
  function createEnergyTrail(scale, tiltY, color) {
    const points = [];
    const segments = 24;
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      points.push(
        new THREE.Vector3(
          Math.cos(a) * scale,
          Math.sin(a * 2) * 0.24,
          Math.sin(a) * scale
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(points, true);
    const tubeGeo = new THREE.TubeGeometry(curve, 72, 0.012, 6, true);
    const tubeMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(tubeGeo, tubeMat);
    mesh.rotation.y = tiltY;
    universeGroup.add(mesh);
    return { mesh, tubeGeo, tubeMat };
  }

  const trailA = createEnergyTrail(1.62, 0.4, 0x8b5cf6);
  const trailB = createEnergyTrail(1.94, -0.7, 0x22d3ee);

  // 6. Adaptive Atmospheric Particle Field
  const particleCount = isMobileViewport ? 64 : 160;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const cViolet = new THREE.Color(0xa78bfa);
  const cCyan = new THREE.Color(0x22d3ee);

  for (let i = 0; i < particleCount; i++) {
    const r = 2.1 + Math.random() * 2.8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const mixed = i % 2 === 0 ? cCyan : cViolet;
    colors[i * 3] = mixed.r;
    colors[i * 3 + 1] = mixed.g;
    colors[i * 3 + 2] = mixed.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const particleMat = new THREE.PointsMaterial({
    size: isMobileViewport ? 0.036 : 0.032,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Responsive Sizing
  function updateSize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    const maxDpr = isMobileViewport ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  updateSize();
  const resizeObserver = new ResizeObserver(updateSize);
  resizeObserver.observe(stage);

  // Cursor & Scroll Parallax State
  let targetX = 0;
  let targetY = 0;
  let scrollFactor = 0;

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 1.15;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 1.15;
  }, { passive: true });

  stage.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
  }, { passive: true });

  function onScroll() {
    const h = Math.max(window.innerHeight, 600);
    scrollFactor = Math.min(1.2, window.scrollY / h);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  renderer.render(scene, camera);
  stage.classList.add('webgl-active');

  if (prefersReducedMotion) return;

  let rafId = null;
  let isVisible = true;
  const clock = new THREE.Clock();

  function animate() {
    if (!isVisible) {
      rafId = null;
      return;
    }

    const elapsed = clock.getElapsedTime();

    heartMesh.rotation.y = -elapsed * 0.45;
    heartMesh.rotation.x = elapsed * 0.3;

    crystalMesh.rotation.y = elapsed * 0.24;
    crystalMesh.rotation.x = Math.sin(elapsed * 0.4) * 0.16;

    cageMesh.rotation.y = -elapsed * 0.16;
    cageMesh.rotation.z = elapsed * 0.1;

    orbit1.ring.rotation.z = elapsed * 0.32;
    orbit2.ring.rotation.z = -elapsed * 0.24;
    orbit3.ring.rotation.z = elapsed * 0.16;

    trailA.mesh.rotation.y = elapsed * 0.22;
    trailA.mesh.rotation.x = Math.sin(elapsed * 0.3) * 0.18;
    trailB.mesh.rotation.y = -elapsed * 0.18;

    particles.rotation.y = elapsed * 0.045;
    particles.rotation.x = scrollFactor * 0.25;

    // Orbiting atmospheric lights
    violetLight.position.x = Math.cos(elapsed * 0.5) * 3.4;
    violetLight.position.y = Math.sin(elapsed * 0.35) * 2.4;
    cyanLight.position.x = Math.sin(elapsed * 0.45) * -3.2;
    cyanLight.position.z = Math.cos(elapsed * 0.4) * 3.2;

    // Smooth cursor + scroll-linked spatial depth
    const desiredRotY = targetX + scrollFactor * 0.55;
    const desiredRotX = targetY + scrollFactor * 0.22;
    universeGroup.rotation.y += (desiredRotY - universeGroup.rotation.y) * 0.06;
    universeGroup.rotation.x += (desiredRotX - universeGroup.rotation.x) * 0.06;
    universeGroup.position.y = Math.sin(elapsed * 1.15) * 0.09;

    camera.position.z += (5.7 + scrollFactor * 0.85 - camera.position.z) * 0.08;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible && rafId === null) {
        clock.getDelta();
        rafId = requestAnimationFrame(animate);
      }
    },
    { threshold: 0.05 }
  );
  intersectionObserver.observe(stage);

  rafId = requestAnimationFrame(animate);

  window.addEventListener('pagehide', () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', onScroll);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    [heartGeo, heartMat, crystalGeo, crystalMat, cageGeo, cageMat, particleGeo, particleMat,
      orbit1.ringGeo, orbit1.ringMat, orbit1.moonGeo, orbit1.moonMat,
      orbit2.ringGeo, orbit2.ringMat, orbit2.moonGeo, orbit2.moonMat,
      orbit3.ringGeo, orbit3.ringMat, orbit3.moonGeo, orbit3.moonMat,
      trailA.tubeGeo, trailA.tubeMat, trailB.tubeGeo, trailB.tubeMat
    ].forEach((obj) => obj.dispose());
    renderer.dispose();
  }, { once: true });
}

initHeroWebGL();
