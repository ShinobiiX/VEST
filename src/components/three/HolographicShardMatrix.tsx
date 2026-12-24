import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface HolographicShardMatrixProps {
  imageUrl: string;
  alt: string;
  mode: 'scroll' | 'assembled' | 'exploded';
  assembleProgressRef?: React.MutableRefObject<number>;
  scrollOutProgress?: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  webglSupported: boolean;
  focusBiasX?: number;
  focusBiasY?: number;
}

const COLS = 36;
const ROWS = 20;
const COUNT = COLS * ROWS;

const SHARD_VERT = /* glsl */ `
  attribute vec2 aGridUv;
  attribute vec3 aScatter;
  attribute vec3 aRotAxis;
  attribute float aRand;

  uniform vec2 uPlaneSize;
  uniform vec2 uGrid;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uAssemble;   // 0.0 = fully scattered matrix, 1.0 = seamlessly locked image
  uniform float uHoverDepth; // subtle ripple while assembled

  varying vec2 vLocalUv;
  varying vec2 vGlobalUv;
  varying float vFlight;
  varying float vRand;

  // Exact Rodrigues rotation around arbitrary normalized axis
  vec3 rotateAroundAxis(vec3 p, vec3 axis, float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
  }

  void main() {
    vLocalUv = uv;
    vRand = aRand;

    // Radial stagger so tiles crystallize smoothly from center outward (with organic jitter)
    float radial = length((aGridUv - 0.5) * vec2(1.4, 1.0));
    float delay = clamp(radial * 0.34 + aRand * 0.24, 0.0, 0.56);
    float span = 0.44;
    float progress = smoothstep(delay, delay + span, uAssemble);
    // Cubic ease-out snap feel
    float eased = 1.0 - pow(1.0 - progress, 3.0);
    float flight = 1.0 - eased;
    vFlight = flight;

    vec2 tileSize = uPlaneSize / uGrid;
    vec2 cellCenter = (aGridUv - 0.5) * uPlaneSize;

    // Slightly shrink tile while flying so glowing gaps & floating edges read clearly;
    // expand cleanly to 1.015 (tiny overlap) when locked for ZERO pixel seams!
    float scaleFactor = mix(0.76 + aRand * 0.14, 1.012, eased);
    vec3 localPos = vec3(position.xy * tileSize * scaleFactor, 0.0);

    // 3D tumbling spin during flight -> settles mathematically flat (0 rad) at lock
    float spinAngle = flight * (1.8 + aRand * 3.4) + flight * sin(uTime * 0.9 + aRand * 6.28) * 0.28;
    localPos = rotateAroundAxis(localPos, normalize(aRotAxis), spinAngle);

    // Subtle breathing hover drift while dispersed
    vec3 drift = vec3(
      sin(uTime * 0.7 + aRand * 12.0) * 0.18,
      cos(uTime * 0.6 + aRand * 9.0) * 0.18,
      sin(uTime * 0.8 + aRand * 15.0) * 0.32
    ) * flight;

    // Arc trajectory so tiles sweep in along curved holographic paths rather than flat linear slides
    float arcZ = sin(eased * 3.14159265) * (0.45 + aRand * 0.95);
    vec3 targetPos = vec3(cellCenter, 0.0);
    vec3 worldOffset = aScatter * flight + drift + vec3(0.0, 0.0, arcZ);

    // Subtle cursor magnetic ripple wave across tiles near pointer
    vec2 mouseWorld = uMouse * (uPlaneSize * 0.5);
    float md = length(cellCenter - mouseWorld);
    float ripple = exp(-md * md * 0.22) * uHoverDepth;
    worldOffset.z += ripple * 0.42;

    // Compute exact continuous UV inside full image (zero distortion once locked)
    vGlobalUv = aGridUv + (uv - 0.5) / uGrid;

    vec3 finalPos = targetPos + localPos + worldOffset;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
  }
`;

const SHARD_FRAG = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uImageSize;
  uniform vec2 uPlaneSize;
  uniform vec2 uFocusBias;
  uniform float uTime;

  varying vec2 vLocalUv;
  varying vec2 vGlobalUv;
  varying float vFlight;
  varying float vRand;

  vec2 coverUv(vec2 uv, vec2 imgSize, vec2 planeSize, vec2 bias) {
    float imgAspect = imgSize.x / max(imgSize.y, 1.0);
    float planeAspect = planeSize.x / max(planeSize.y, 1.0);
    vec2 s = vec2(1.0);
    if (planeAspect > imgAspect) {
      s.y = imgAspect / planeAspect;
    } else {
      s.x = planeAspect / imgAspect;
    }
    return (uv - 0.5) * s + bias;
  }

  float luma(vec3 c) {
    return dot(c, vec3(0.2126, 0.7152, 0.0722));
  }

  // Smooth fade at outer perimeter so image dissolves naturally into #020408
  float outerVignette(vec2 uv) {
    vec2 d = abs(uv - 0.5) * 2.0;
    float mx = 1.0 - smoothstep(0.68, 0.99, d.x);
    float my = 1.0 - smoothstep(0.66, 0.99, d.y);
    return mx * my;
  }

  void main() {
    vec2 texUv = coverUv(vGlobalUv, uImageSize, uPlaneSize, uFocusBias);
    if (texUv.x < 0.0 || texUv.x > 1.0 || texUv.y < 0.0 || texUv.y > 1.0) {
      discard;
    }

    float env = outerVignette(vGlobalUv);

    // Subtle chromatic hologram offset proportional to tile flight state
    float ca = vFlight * 0.0045;
    vec3 col;
    col.r = texture2D(uTexture, texUv + vec2(ca, 0.0)).r;
    col.g = texture2D(uTexture, texUv).g;
    col.b = texture2D(uTexture, texUv - vec2(ca, 0.0)).b;

    float lum = luma(col);

    // Hide empty pure-black background shards while flying so only real sculpture pieces fly!
    float structurePresence = smoothstep(0.012, 0.085, lum);
    float visibility = mix(1.0, 0.14 + structurePresence * 0.86, clamp(vFlight * 1.4, 0.0, 1.0));

    // Glowing holographic cyan/electric bevel frame on each individual shard while flying
    vec2 edgeD = abs(vLocalUv - 0.5) * 2.0;
    float maxEdge = max(edgeD.x, edgeD.y);
    float rim = smoothstep(0.76, 0.98, maxEdge);

    vec3 electric = vec3(0.04, 0.44, 1.0);
    vec3 neonCyan = vec3(0.0, 0.78, 1.0);
    vec3 ice = vec3(0.62, 0.88, 1.0);

    float scan = sin(vGlobalUv.y * 220.0 - uTime * 4.5 + vRand * 6.28) * 0.5 + 0.5;
    vec3 holoTint = mix(electric, neonCyan, scan) * (0.28 + lum * 1.15);

    vec3 outCol = mix(col, mix(col, holoTint, 0.52), clamp(vFlight * 0.95, 0.0, 1.0));
    outCol += mix(electric, ice, rim) * rim * vFlight * (1.25 + scan * 0.35);

    // Faint blue shimmer energy flash right as a shard locks into place (vFlight ~ 0.12)
    float lockFlash = exp(-pow((vFlight - 0.10) * 14.0, 2.0));
    outCol += neonCyan * lockFlash * 0.55;

    float alpha = env * visibility * mix(1.0, 0.92, vFlight);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(outCol, alpha);
  }
`;

function seededRandom(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

interface RigProps {
  imageUrl: string;
  mode: 'scroll' | 'assembled' | 'exploded';
  assembleProgressRef?: React.MutableRefObject<number>;
  scrollOutProgress?: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  focusBiasX: number;
  focusBiasY: number;
}

const ShardMatrixRig: React.FC<RigProps> = ({
  imageUrl,
  mode,
  assembleProgressRef,
  scrollOutProgress,
  pointerRef,
  reducedMotion,
  focusBiasX,
  focusBiasY,
}) => {
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const texCache = useRef<Map<string, THREE.Texture>>(new Map());
  const activeUrlRef = useRef(imageUrl);
  const currentAssemble = useRef(reducedMotion ? 1.0 : assembleProgressRef ? assembleProgressRef.current : 0.0);
  const smoothPtr = useRef({ x: 0, y: 0 });
  const imgSizeRef = useRef(new THREE.Vector2(1600, 900));

  // Instanced geometry with deterministic per-tile scatter & rotation attributes
  const instGeo = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1, 1, 1);
    const gridUvs = new Float32Array(COUNT * 2);
    const scatters = new Float32Array(COUNT * 3);
    const rotAxes = new Float32Array(COUNT * 3);
    const rands = new Float32Array(COUNT);

    let idx = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const u = (c + 0.5) / COLS;
        const v = (r + 0.5) / ROWS;
        gridUvs[idx * 2] = u;
        gridUvs[idx * 2 + 1] = v;

        const r1 = seededRandom(idx + 1.1);
        const r2 = seededRandom(idx + 23.7);
        const r3 = seededRandom(idx + 57.3);
        const r4 = seededRandom(idx + 91.9);

        // Scatter outward from center + forward/backward in Z
        const dx = u - 0.5;
        const dy = v - 0.5;
        const radial = Math.sqrt(dx * dx + dy * dy) + 0.15;
        const burst = 1.9 + r1 * 3.8;
        scatters[idx * 3] = (dx / radial) * burst + (r2 - 0.5) * 2.2;
        scatters[idx * 3 + 1] = (dy / radial) * burst * 0.72 + (r3 - 0.5) * 1.8;
        scatters[idx * 3 + 2] = (r1 - 0.42) * 5.2;

        // Random unit-ish rotation axis
        rotAxes[idx * 3] = r2 * 2 - 1;
        rotAxes[idx * 3 + 1] = r3 * 2 - 1;
        rotAxes[idx * 3 + 2] = r4 * 2 - 1;

        rands[idx] = r4;
        idx++;
      }
    }

    base.setAttribute('aGridUv', new THREE.InstancedBufferAttribute(gridUvs, 2));
    base.setAttribute('aScatter', new THREE.InstancedBufferAttribute(scatters, 3));
    base.setAttribute('aRotAxis', new THREE.InstancedBufferAttribute(rotAxes, 3));
    base.setAttribute('aRand', new THREE.InstancedBufferAttribute(rands, 1));
    return base;
  }, []);

  const blankTex = useMemo(() => {
    const data = new Uint8Array([2, 4, 8, 255]);
    const t = new THREE.DataTexture(data, 1, 1);
    t.needsUpdate = true;
    return t;
  }, []);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHARD_VERT,
        fragmentShader: SHARD_FRAG,
        uniforms: {
          uTexture: { value: blankTex },
          uImageSize: { value: new THREE.Vector2(1600, 900) },
          uPlaneSize: { value: new THREE.Vector2(16, 9) },
          uFocusBias: { value: new THREE.Vector2(focusBiasX, focusBiasY) },
          uGrid: { value: new THREE.Vector2(COLS, ROWS) },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uTime: { value: 0 },
          uAssemble: { value: reducedMotion ? 1 : 0 },
          uHoverDepth: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [blankTex, focusBiasX, focusBiasY, reducedMotion]
  );

  const applyTexture = (tex: THREE.Texture) => {
    const img = tex.image as HTMLImageElement | undefined;
    if (img && img.width && img.height) {
      imgSizeRef.current.set(img.width, img.height);
    }
    mat.uniforms.uTexture.value = tex;
    mat.uniforms.uImageSize.value.copy(imgSizeRef.current);
  };

  useEffect(() => {
    let cancelled = false;
    activeUrlRef.current = imageUrl;

    const cached = texCache.current.get(imageUrl);
    if (cached) {
      applyTexture(cached);
      return;
    }

    const loader = new THREE.TextureLoader();
    loader.load(imageUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      texCache.current.set(imageUrl, tex);
      if (!cancelled && activeUrlRef.current === imageUrl) {
        applyTexture(tex);
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl]);

  useEffect(() => {
    mat.uniforms.uFocusBias.value.set(focusBiasX, focusBiasY);
  }, [focusBiasX, focusBiasY, mat]);

  useEffect(() => {
    const cache = texCache.current;
    return () => {
      instGeo.dispose();
      blankTex.dispose();
      mat.dispose();
      cache.forEach((t) => t.dispose());
      cache.clear();
    };
  }, [instGeo, blankTex, mat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.getElapsedTime();

    smoothPtr.current.x = THREE.MathUtils.lerp(smoothPtr.current.x, pointerRef.current.x, dt * 4.5);
    smoothPtr.current.y = THREE.MathUtils.lerp(smoothPtr.current.y, pointerRef.current.y, dt * 4.5);

    // Pure scroll-driven assembly (with optional manual Explode / Lock preview override)
    let targetAssemble = 1.0;
    if (mode === 'exploded') {
      targetAssemble = 0.02;
    } else if (mode === 'assembled') {
      targetAssemble = 1.0;
    } else if (reducedMotion) {
      targetAssemble = 1.0;
    } else if (assembleProgressRef) {
      targetAssemble = THREE.MathUtils.clamp(assembleProgressRef.current, 0, 1);
    } else if (scrollOutProgress) {
      targetAssemble = THREE.MathUtils.clamp(scrollOutProgress.current, 0, 1);
    }

    // Crisp, buttery scrub tracking with zero sluggish auto-assembly delay
    const lerpSpeed = mode === 'scroll' ? 8.5 : 3.2;
    currentAssemble.current = THREE.MathUtils.lerp(
      currentAssemble.current,
      targetAssemble,
      reducedMotion ? 1 : 1 - Math.exp(-lerpSpeed * dt)
    );

    const flight = 1.0 - currentAssemble.current;

    const planeW = viewport.width * 1.12;
    const planeH = viewport.height * 1.12;

    mat.uniforms.uPlaneSize.value.set(planeW, planeH);
    mat.uniforms.uMouse.value.set(smoothPtr.current.x, -smoothPtr.current.y);
    mat.uniforms.uTime.value = t;
    mat.uniforms.uAssemble.value = currentAssemble.current;
    mat.uniforms.uHoverDepth.value = reducedMotion ? 0 : 0.75;

    // Gentle 3D camera-like tilt to showcase physical flying Z-depth!
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        smoothPtr.current.x * (0.06 + flight * 0.22) + flight * 0.14 * Math.sin(t * 0.4),
        dt * 3.8
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -smoothPtr.current.y * (0.045 + flight * 0.14),
        dt * 3.8
      );
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh args={[instGeo, mat, COUNT]} frustumCulled={false} />
    </group>
  );
};

class MatrixErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const HolographicShardMatrix: React.FC<HolographicShardMatrixProps> = ({
  imageUrl,
  alt,
  mode,
  assembleProgressRef,
  scrollOutProgress,
  pointerRef,
  reducedMotion,
  webglSupported,
  focusBiasX = 0.5,
  focusBiasY = 0.5,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const staticFallback = (
    <img
      src={imageUrl}
      alt={alt}
      className="w-full h-full object-cover object-center opacity-92 mix-blend-lighten"
    />
  );

  if (!webglSupported) {
    return <div className="w-full h-full">{staticFallback}</div>;
  }

  return (
    <div ref={hostRef} className="w-full h-full" role="img" aria-label={alt}>
      <MatrixErrorBoundary fallback={staticFallback}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 7.2], fov: 40, near: 0.1, far: 30 }}
          frameloop={inView ? 'always' : 'demand'}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          <ShardMatrixRig
            imageUrl={imageUrl}
            mode={mode}
            assembleProgressRef={assembleProgressRef}
            scrollOutProgress={scrollOutProgress}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
            focusBiasX={focusBiasX}
            focusBiasY={focusBiasY}
          />
        </Canvas>
      </MatrixErrorBoundary>
    </div>
  );
};
