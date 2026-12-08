import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, EyeOff, Layers, RotateCcw, Sparkles, User } from 'lucide-react';
import { BilingualStrings } from '../data/i18n';

interface YaldaHat3DViewerProps {
  copy: BilingualStrings['viewer3d'];
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createWatermelonCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 32, 32);

  // Pixel-art triangular watermelon slice sprite
  const rows = [
    '................................',
    '..............RRRR..............',
    '............RRRRRRRR............',
    '...........RRRRKRRRRR...........',
    '..........RRRRRRRRRRRR..........',
    '.........RRRKRRRRRRKRRR.........',
    '........RRRRRRRRRRRRRRRR........',
    '.......RRRRRRRKRRRRRRRRRR.......',
    '......RRRRKRRRRRRRRRRKRRRR......',
    '.....RRRRRRRRRRRRRRRRRRRRRR.....',
    '....PPPPPPPPPPPPPPPPPPPPPPPP....',
    '...GGGGGGGGGGGGGGGGGGGGGGGGGG...',
    '...DDDDDDDDDDDDDDDDDDDDDDDDDD...',
    '................................',
  ];
  const palette: Record<string, string> = {
    R: '#E63956',
    K: '#1B1B22',
    P: '#D9F2C6',
    G: '#35A854',
    D: '#1F6E35',
  };
  const offsetY = 9;
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (palette[ch]) {
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x, y + offsetY, 1, 1);
      }
    }
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

export function YaldaHat3DViewer({ copy }: YaldaHat3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [exploded, setExploded] = useState(false);
  const [showHead, setShowHead] = useState(true);
  const [showParticles, setShowParticles] = useState(true);
  const [autoSpin, setAutoSpin] = useState(true);
  const [yOffset, setYOffset] = useState(0);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    exploded: false,
    showHead: true,
    showParticles: true,
    autoSpin: true,
    yOffset: 0,
    resetRequested: false,
  });

  useEffect(() => {
    stateRef.current.exploded = exploded;
    stateRef.current.showHead = showHead;
    stateRef.current.showParticles = showParticles;
    stateRef.current.autoSpin = autoSpin;
    stateRef.current.yOffset = yOffset;
  }, [exploded, showHead, showParticles, autoSpin, yOffset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0F0F16');
    scene.fog = new THREE.FogExp2('#0F0F16', 0.065);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(3.2, 2.35, 3.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 0.45, 0);
    controls.minDistance = 2.1;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.update();

    // Lighting rig: warm key + cool hemisphere fill + crimson/gold rim
    const hemi = new THREE.HemisphereLight('#C7D5F2', '#1C1418', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFE7C4', 2.1);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E63956', 1.1);
    rimLight.position.set(-4, 2.5, -3.5);
    scene.add(rimLight);

    // Pedestal & soft contact shadow disc
    const pedestalGeo = new THREE.CylinderGeometry(1.45, 1.58, 0.16, 32);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: '#191924',
      roughness: 0.65,
      metalness: 0.25,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -1.05;
    pedestal.receiveShadow = !isSoftwareGl;
    scene.add(pedestal);

    const ringGeo = new THREE.TorusGeometry(1.46, 0.018, 12, 48);
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: '#E5B24C',
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.4,
    });
    const pedestalRing = new THREE.Mesh(ringGeo, goldMat);
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = -0.96;
    scene.add(pedestalRing);

    // Materials with calibrated roughness/metalness contrast
    const furMat = new THREE.MeshStandardMaterial({
      color: '#F3ECE2',
      roughness: 0.92,
      metalness: 0.0,
    });
    const knitMat = new THREE.MeshStandardMaterial({
      color: '#B81D38',
      roughness: 0.84,
      metalness: 0.02,
    });
    const knitDarkMat = new THREE.MeshStandardMaterial({
      color: '#8E1429',
      roughness: 0.86,
      metalness: 0.02,
    });
    const rubyMat = new THREE.MeshPhysicalMaterial({
      color: '#E62E4D',
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 1.0,
      emissive: '#3D0712',
      emissiveIntensity: 0.55,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#2F8F4E',
      roughness: 0.55,
      metalness: 0.05,
    });
    const melonRindMat = new THREE.MeshStandardMaterial({
      color: '#2F9E44',
      roughness: 0.6,
      metalness: 0.05,
    });
    const melonFleshMat = new THREE.MeshStandardMaterial({
      color: '#E93A57',
      roughness: 0.52,
      metalness: 0.04,
    });
    const lanternCoreMat = new THREE.MeshStandardMaterial({
      color: '#FFD166',
      emissive: '#FF9E2C',
      emissiveIntensity: 1.5,
      roughness: 0.3,
      metalness: 0.1,
    });
    const headSkinMat = new THREE.MeshStandardMaterial({
      color: '#C79B74',
      roughness: 0.78,
      metalness: 0.0,
    });
    const headHairMat = new THREE.MeshStandardMaterial({
      color: '#3B281E',
      roughness: 0.88,
      metalness: 0.0,
    });
    const eyeWhiteMat = new THREE.MeshStandardMaterial({
      color: '#F8FAFC',
      roughness: 0.4,
    });
    const eyeIrisMat = new THREE.MeshStandardMaterial({
      color: '#3B6FD8',
      roughness: 0.35,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Optional Wearer Voxel Head (Minecraft Bedrock 8x8x8 proportions scaled cleanly)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, -0.32, 0);
    const addBox = (
      parent: THREE.Group,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = !isSoftwareGl;
      parent.add(mesh);
      return mesh;
    };

    addBox(headGroup, 1.0, 1.0, 1.0, 0, 0, 0, headSkinMat);
    addBox(headGroup, 1.03, 0.24, 1.03, 0, 0.4, 0, headHairMat);
    addBox(headGroup, 0.14, 0.1, 0.04, -0.22, 0.02, 0.505, eyeWhiteMat);
    addBox(headGroup, 0.14, 0.1, 0.04, 0.22, 0.02, 0.505, eyeWhiteMat);
    addBox(headGroup, 0.08, 0.1, 0.045, -0.18, 0.02, 0.51, eyeIrisMat);
    addBox(headGroup, 0.08, 0.1, 0.045, 0.18, 0.02, 0.51, eyeIrisMat);
    addBox(headGroup, 0.2, 0.1, 0.04, 0, -0.14, 0.505, headHairMat);
    rootGroup.add(headGroup);

    // Hat Master Group (42 voxel cubes across 4 distinct articulated layers)
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.22, 0);
    rootGroup.add(hatGroup);

    // Layer 1: Fur Brim & Gold Trim (16 cubes)
    const brimLayer = new THREE.Group();
    hatGroup.add(brimLayer);
    const brimPositions: Array<[number, number, number, number, number, number, THREE.Material]> = [
      // 8 fur brim blocks wrapping perimeter
      [1.24, 0.2, 0.22, 0, 0.04, 0.54, furMat],
      [1.24, 0.2, 0.22, 0, 0.04, -0.54, furMat],
      [0.22, 0.2, 1.0, -0.54, 0.04, 0, furMat],
      [0.22, 0.2, 1.0, 0.54, 0.04, 0, furMat],
      [0.26, 0.22, 0.26, -0.52, 0.06, 0.52, furMat],
      [0.26, 0.22, 0.26, 0.52, 0.06, 0.52, furMat],
      [0.26, 0.22, 0.26, -0.52, 0.06, -0.52, furMat],
      [0.26, 0.22, 0.26, 0.52, 0.06, -0.52, furMat],
      // 8 gold trim inlay strips
      [1.18, 0.07, 0.08, 0, 0.15, 0.58, goldMat],
      [1.18, 0.07, 0.08, 0, 0.15, -0.58, goldMat],
      [0.08, 0.07, 1.16, -0.58, 0.15, 0, goldMat],
      [0.08, 0.07, 1.16, 0.58, 0.15, 0, goldMat],
      [0.14, 0.08, 0.14, -0.56, 0.16, 0.56, goldMat],
      [0.14, 0.08, 0.14, 0.56, 0.16, 0.56, goldMat],
      [0.14, 0.08, 0.14, -0.56, 0.16, -0.56, goldMat],
      [0.14, 0.08, 0.14, 0.56, 0.16, -0.56, goldMat],
    ];
    brimPositions.forEach(([w, h, d, x, y, z, m]) => addBox(brimLayer, w, h, d, x, y, z, m));

    // Layer 2: Red Knit Hat folding backwards with Pom-Pom (14 cubes)
    const crownLayer = new THREE.Group();
    hatGroup.add(crownLayer);
    const crownPositions: Array<[number, number, number, number, number, number, THREE.Material]> = [
      [1.04, 0.26, 1.04, 0, 0.27, 0, knitMat],
      [0.94, 0.24, 0.96, 0, 0.48, -0.05, knitDarkMat],
      [0.82, 0.22, 0.86, 0, 0.67, -0.14, knitMat],
      [0.68, 0.2, 0.74, 0, 0.83, -0.26, knitDarkMat],
      [0.54, 0.18, 0.62, 0, 0.94, -0.42, knitMat],
      [0.42, 0.16, 0.48, 0, 0.96, -0.62, knitDarkMat],
      [0.32, 0.18, 0.36, 0, 0.88, -0.82, knitMat],
      [0.24, 0.2, 0.28, 0, 0.74, -0.96, knitDarkMat],
      // Ribbed knit accents
      [1.08, 0.08, 0.14, 0, 0.34, 0.48, knitDarkMat],
      [0.98, 0.08, 0.14, 0, 0.54, 0.36, knitMat],
      // Pom-pom at folded tip (4 voxel puffs)
      [0.24, 0.24, 0.24, 0, 0.62, -1.1, furMat],
      [0.18, 0.18, 0.18, 0.07, 0.68, -1.14, goldMat],
      [0.16, 0.16, 0.16, -0.07, 0.58, -1.12, furMat],
      [0.14, 0.14, 0.14, 0, 0.54, -1.17, furMat],
    ];
    crownPositions.forEach(([w, h, d, x, y, z, m]) => addBox(crownLayer, w, h, d, x, y, z, m));

    // Layer 3: Pomegranate, Watermelon Slice & Leaves (7 cubes)
    const emblemLayer = new THREE.Group();
    hatGroup.add(emblemLayer);
    // Pomegranate cluster (front-left)
    addBox(emblemLayer, 0.22, 0.22, 0.18, -0.32, 0.28, 0.56, rubyMat);
    addBox(emblemLayer, 0.1, 0.08, 0.08, -0.32, 0.41, 0.56, goldMat);
    // Leaves
    addBox(emblemLayer, 0.18, 0.08, 0.08, -0.16, 0.36, 0.56, leafMat);
    addBox(emblemLayer, 0.16, 0.08, 0.08, 0.12, 0.34, 0.57, leafMat);
    // Watermelon slice crest (front-right)
    addBox(emblemLayer, 0.28, 0.07, 0.1, 0.3, 0.23, 0.58, melonRindMat);
    addBox(emblemLayer, 0.22, 0.11, 0.09, 0.3, 0.31, 0.58, melonFleshMat);
    addBox(emblemLayer, 0.12, 0.07, 0.08, 0.3, 0.38, 0.58, melonFleshMat);

    // Layer 4: Hanging Lanterns & Rubies (5 cubes)
    const ornamentLayer = new THREE.Group();
    hatGroup.add(ornamentLayer);
    // Left & right hanging lanterns
    addBox(ornamentLayer, 0.12, 0.18, 0.12, -0.62, -0.08, 0.28, lanternCoreMat);
    addBox(ornamentLayer, 0.15, 0.05, 0.15, -0.62, 0.03, 0.28, goldMat);
    addBox(ornamentLayer, 0.12, 0.18, 0.12, 0.62, -0.08, 0.28, lanternCoreMat);
    addBox(ornamentLayer, 0.15, 0.05, 0.15, 0.62, 0.03, 0.28, goldMat);
    // Center ruby jewel
    addBox(ornamentLayer, 0.12, 0.14, 0.1, 0, 0.24, 0.61, rubyMat);

    // Watermelon Particles Group (yalda:watermelon sprite planes)
    const particlesGroup = new THREE.Group();
    scene.add(particlesGroup);
    const melonTex = createWatermelonCanvasTexture();
    const spriteMat = new THREE.SpriteMaterial({
      map: melonTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    interface ParticleDatum {
      sprite: THREE.Sprite;
      angle: number;
      radius: number;
      speed: number;
      y: number;
    }
    const particleItems: ParticleDatum[] = [];
    for (let i = 0; i < 12; i++) {
      const sprite = new THREE.Sprite(spriteMat);
      const scale = 0.22 + (i % 3) * 0.05;
      sprite.scale.set(scale, scale, 1);
      const angle = (i / 12) * Math.PI * 2;
      const radius = 0.95 + (i % 4) * 0.2;
      const y = -0.3 + (i / 12) * 1.9;
      sprite.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      particlesGroup.add(sprite);
      particleItems.push({ sprite, angle, radius, speed: 0.28 + (i % 3) * 0.08, y });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    let explodeProgress = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const st = stateRef.current;

      if (st.resetRequested) {
        camera.position.set(3.2, 2.35, 3.6);
        controls.target.set(0, 0.45, 0);
        controls.update();
        st.resetRequested = false;
      }

      headGroup.visible = st.showHead;
      particlesGroup.visible = st.showParticles;

      if (st.autoSpin) {
        rootGroup.rotation.y += dt * 0.48;
      }

      hatGroup.position.y = THREE.MathUtils.damp(
        hatGroup.position.y,
        0.22 + st.yOffset,
        10,
        dt
      );

      explodeProgress = THREE.MathUtils.damp(
        explodeProgress,
        st.exploded ? 1 : 0,
        7,
        dt
      );
      brimLayer.position.y = explodeProgress * 0.0;
      crownLayer.position.y = explodeProgress * 0.42;
      emblemLayer.position.z = explodeProgress * 0.34;
      emblemLayer.position.y = explodeProgress * 0.16;
      ornamentLayer.position.y = -explodeProgress * 0.28;

      if (st.showParticles) {
        for (const p of particleItems) {
          p.y -= dt * p.speed;
          p.angle += dt * 0.35;
          if (p.y < -0.75) {
            p.y = 1.45;
          }
          p.sprite.position.set(
            Math.cos(p.angle) * p.radius,
            p.y,
            Math.sin(p.angle) * p.radius
          );
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      envTexture.dispose();
      melonTex.dispose();
      spriteMat.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[500px] lg:h-[540px] rounded-xl overflow-hidden border border-white/10 bg-[#0F0F16]">
      {webglUnavailable ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
          <p className="text-base font-medium text-[#F4F3F6]">{copy.title}</p>
          <p className="text-sm text-[#A1A1B5] mt-2">{copy.subtitle}</p>
        </div>
      ) : (
        <div
          ref={mountRef}
          data-testid="yalda-3d-canvas"
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label={copy.title}
        />
      )}

      {/* Minimal Top Caption Overlay (non-obstructive, zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-4 inset-x-4 flex items-start justify-between gap-4">
        <div className="bg-[#12121A]/90 border border-white/10 rounded-lg px-3.5 py-2 max-w-md">
          <p className="text-sm font-semibold text-[#F4F3F6]">{copy.title}</p>
          <p className="text-xs text-[#A1A1B5] mt-0.5">{copy.subtitle}</p>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero backdrop-blur over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[720px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setControlsCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#161621]/95 border border-white/10 text-xs font-medium text-[#D6D6E2] hover:text-white transition-colors whitespace-nowrap"
        >
          {controlsCollapsed ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{controlsCollapsed ? copy.showControls : copy.hideControls}</span>
        </button>

        {!controlsCollapsed && (
          <div className="w-full bg-[#14141E]/95 border border-white/12 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                aria-pressed={exploded}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  exploded
                    ? 'bg-[#D92B4B] text-white'
                    : 'bg-[#1F1F2D] text-[#D6D6E2] hover:bg-[#282839]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{copy.explode}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHead((v) => !v)}
                aria-pressed={showHead}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showHead
                    ? 'bg-[#D4A24C] text-[#111118]'
                    : 'bg-[#1F1F2D] text-[#D6D6E2] hover:bg-[#282839]'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>{copy.wearerHead}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowParticles((v) => !v)}
                aria-pressed={showParticles}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showParticles
                    ? 'bg-[#2F9E44] text-white'
                    : 'bg-[#1F1F2D] text-[#D6D6E2] hover:bg-[#282839]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{copy.particles}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoSpin((v) => !v)}
                aria-pressed={autoSpin}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  autoSpin
                    ? 'bg-white/15 text-white'
                    : 'bg-[#1F1F2D] text-[#D6D6E2] hover:bg-[#282839]'
                }`}
              >
                <span>{copy.autoSpin}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stateRef.current.resetRequested = true;
                  setYOffset(0);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1F1F2D] text-[#D6D6E2] hover:bg-[#282839] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{copy.resetView}</span>
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#C4C4D4] whitespace-nowrap">
              <span>{copy.yOffsetLabel}</span>
              <input
                type="range"
                min={-0.25}
                max={0.25}
                step={0.01}
                value={yOffset}
                onChange={(e) => setYOffset(Number(e.target.value))}
                className="w-20 accent-[#D92B4B]"
              />
              <span dir="ltr" className="font-mono tabular-nums text-[11px] w-11 text-end">
                {yOffset >= 0 ? `+${yOffset.toFixed(2)}` : yOffset.toFixed(2)}
              </span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
