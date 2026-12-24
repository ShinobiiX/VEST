import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface HolographicLayersStageProps {
  imageUrl: string;
  alt: string;
  mode: 'assembled' | 'exploded';
  scrollOutProgress?: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  webglSupported: boolean;
  focusBiasX?: number; // e.g. 0.56 for slightly shifted focal point
  focusBiasY?: number;
}

// Shared vertex shader with gentle perspective tilt-safe UVs
const LAYER_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Multi-purpose GLSL holographic decomposition fragment shader:
// Mode 0: Obsidian Base (full image, locked cleanly when uSep -> 0)
// Mode 1: Deep Structural Glass (low-mid band)
// Mode 2: Mid-Tone Architectural Body (mid band)
// Mode 3: Specular Reflection Strata (upper-mid band)
// Mode 4: Sobel Edge-Detected Holographic Wireframe (true edge extraction!)
// Mode 5: Fiber-Optic Blue Highlight Pulse (brightest luminous contours)
const LAYER_FRAG = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uImageSize;
  uniform vec2 uPlaneSize;
  uniform vec2 uFocusBias;
  uniform float uTime;
  uniform float uSep;       // 0.0 = perfectly locked final image, 1.0 = fully exploded hologram
  uniform float uLayerType; // 0..5
  uniform float uOpacity;

  varying vec2 vUv;

  // Aspect-preserving object-cover UV transform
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

  // Smooth edge-dissolve vignette so tilted planes melt seamlessly into #020408
  float edgeMask(vec2 uv) {
    vec2 d = abs(uv - 0.5) * 2.0;
    float mx = 1.0 - smoothstep(0.70, 0.99, d.x);
    float my = 1.0 - smoothstep(0.68, 0.99, d.y);
    return mx * my;
  }

  void main() {
    vec2 texUv = coverUv(vUv, uImageSize, uPlaneSize, uFocusBias);

    // Prevent harsh edge clamping
    if (texUv.x < 0.0 || texUv.x > 1.0 || texUv.y < 0.0 || texUv.y > 1.0) {
      discard;
    }

    vec2 texel = 1.0 / max(uImageSize, vec2(1.0));
    float env = edgeMask(vUv);

    // Subtle holographic RGB separation only while layers are exploding/assembling
    float ca = uSep * 0.0042;
    vec3 colRaw;
    colRaw.r = texture2D(uTexture, texUv + vec2(ca, 0.0)).r;
    colRaw.g = texture2D(uTexture, texUv).g;
    colRaw.b = texture2D(uTexture, texUv - vec2(ca, 0.0)).b;

    float lum = luma(colRaw);

    // Horizontal holographic scanline wave visible only while separated
    float scanWave = sin(vUv.y * 260.0 - uTime * 3.8) * 0.5 + 0.5;
    float scanBand = exp(-pow((fract(vUv.y - uTime * 0.14) - 0.5) * 16.0, 2.0));
    float scanMod = mix(1.0, 0.80 + 0.25 * scanWave + 0.45 * scanBand, uSep);

    vec3 neonCyan = vec3(0.0, 0.72, 1.0);
    vec3 electricBlue = vec3(0.04, 0.42, 1.0);
    vec3 iceBlue = vec3(0.56, 0.85, 1.0);

    vec3 outCol = colRaw;
    float alpha = 1.0;

    if (uLayerType < 0.5) {
      // Layer 0: Base Obsidian Image (always pixel-faithful when locked at uSep = 0!)
      float baseTint = mix(0.0, 0.35, uSep);
      vec3 holoBase = mix(colRaw, vec3(0.02, 0.08, 0.22) + colRaw * vec3(0.45, 0.78, 1.25), baseTint);
      outCol = holoBase * mix(1.0, scanMod, uSep * 0.65);
      // Slight dim while exploded so upper holographic strata pop crisply
      alpha = mix(1.0, 0.48, uSep) * env * uOpacity;
    } else if (uLayerType < 1.5) {
      // Layer 1: Deep Structural Glass Band
      float band = smoothstep(0.05, 0.18, lum) * (1.0 - smoothstep(0.32, 0.52, lum));
      outCol = mix(colRaw, electricBlue * (0.55 + lum * 1.6) + colRaw * 0.55, 0.72) * scanMod;
      alpha = band * uSep * 0.78 * env * uOpacity;
    } else if (uLayerType < 2.5) {
      // Layer 2: Mid-Tone Architectural Body
      float band = smoothstep(0.18, 0.34, lum) * (1.0 - smoothstep(0.54, 0.74, lum));
      outCol = mix(colRaw, vec3(0.18, 0.62, 1.0) * (lum * 1.4) + colRaw * 0.7, 0.55) * scanMod;
      alpha = band * uSep * 0.84 * env * uOpacity;
    } else if (uLayerType < 3.5) {
      // Layer 3: Upper Specular Reflection Band
      float band = smoothstep(0.38, 0.58, lum) * (1.0 - smoothstep(0.76, 0.94, lum));
      outCol = mix(colRaw * 1.15, iceBlue * (lum * 1.25), 0.45) * scanMod;
      alpha = band * uSep * 0.88 * env * uOpacity;
    } else if (uLayerType < 4.5) {
      // Layer 4: Live 3x3 Sobel Edge-Detected Holographic Wireframe
      float tl = luma(texture2D(uTexture, texUv + texel * vec2(-1.4,  1.4)).rgb);
      float t  = luma(texture2D(uTexture, texUv + texel * vec2( 0.0,  1.4)).rgb);
      float tr = luma(texture2D(uTexture, texUv + texel * vec2( 1.4,  1.4)).rgb);
      float l  = luma(texture2D(uTexture, texUv + texel * vec2(-1.4,  0.0)).rgb);
      float r  = luma(texture2D(uTexture, texUv + texel * vec2( 1.4,  0.0)).rgb);
      float bl = luma(texture2D(uTexture, texUv + texel * vec2(-1.4, -1.4)).rgb);
      float b  = luma(texture2D(uTexture, texUv + texel * vec2( 0.0, -1.4)).rgb);
      float br = luma(texture2D(uTexture, texUv + texel * vec2( 1.4, -1.4)).rgb);

      float gx = -tl - 2.0 * l - bl + tr + 2.0 * r + br;
      float gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
      float edge = smoothstep(0.08, 0.34, length(vec2(gx, gy)));

      // Suppress random background noise edges in deep pure black regions
      float structureGate = smoothstep(0.02, 0.14, lum);
      edge *= structureGate;

      float pulse = 0.78 + 0.32 * sin(uTime * 2.1 + vUv.y * 10.0);
      outCol = mix(electricBlue, neonCyan, clamp(edge * 1.15, 0.0, 1.0)) * (1.35 * pulse + scanBand * 0.85);
      // Faint wireframe shimmer stays alive even when locked (0.14) and flares bright when separated (0.95)
      alpha = edge * mix(0.14, 0.96, uSep) * env * uOpacity;
    } else {
      // Layer 5: Brightest Fiber-Optic Blue Laser Highlights (closest to viewer)
      float blueBias = clamp((colRaw.b - colRaw.r * 0.45) * 2.2, 0.0, 1.0);
      float hi = smoothstep(0.40, 0.82, max(lum, blueBias * 0.85));
      float shimmer = 0.88 + 0.18 * sin(uTime * 2.8 - vUv.y * 6.0);
      outCol = mix(neonCyan, iceBlue, hi) * (1.45 * shimmer + scanBand * 0.65);
      // Subtle micro-glow persists subtly at lock for alive luxury sheen
      alpha = hi * mix(0.18, 0.92, uSep) * env * uOpacity;
    }

    // Subtle crisp rounded frame glow on mid/wireframe strata only while exploded
    float frameD = max(abs(vUv.x - 0.5), abs(vUv.y - 0.5));
    float borderLine = smoothstep(0.486, 0.491, frameD) * (1.0 - smoothstep(0.494, 0.498, frameD));
    if (uLayerType > 0.5 && uLayerType < 4.5) {
      outCol += electricBlue * borderLine * 0.55 * uSep;
      alpha = max(alpha, borderLine * 0.22 * uSep);
    }

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(outCol, alpha);
  }
`;

// Z-depth spacing multiplier per layer (0 = back obsidian base ... 5 = closest highlight plane)
const LAYER_CONFIGS = [
  { type: 0, zOffset: -0.95, additive: false, xyDrift: [-0.14, -0.06] },
  { type: 1, zOffset: -0.45, additive: true,  xyDrift: [-0.07, -0.03] },
  { type: 2, zOffset:  0.02, additive: true,  xyDrift: [ 0.0,   0.0 ] },
  { type: 3, zOffset:  0.50, additive: true,  xyDrift: [ 0.07,  0.03] },
  { type: 4, zOffset:  1.02, additive: true,  xyDrift: [ 0.12,  0.05] },
  { type: 5, zOffset:  1.52, additive: true,  xyDrift: [ 0.18,  0.08] },
];

interface LayerRigProps {
  imageUrl: string;
  mode: 'assembled' | 'exploded';
  scrollOutProgress?: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  focusBiasX: number;
  focusBiasY: number;
}

const HolographicLayerRig: React.FC<LayerRigProps> = ({
  imageUrl,
  mode,
  scrollOutProgress,
  pointerRef,
  reducedMotion,
  focusBiasX,
  focusBiasY,
}) => {
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const texCache = useRef<Map<string, THREE.Texture>>(new Map());

  // Separation animation state: starts exploded (1.0) on load and self-assembles smoothly!
  const currentSep = useRef(reducedMotion ? 0 : 1.0);
  const introTimer = useRef(reducedMotion ? 10 : 0);
  const fadeAlpha = useRef(1);
  const activeUrlRef = useRef(imageUrl);
  const smoothPtr = useRef({ x: 0, y: 0 });
  const imgSizeRef = useRef(new THREE.Vector2(1600, 900));

  // Shared 1x1 plane geometry (scaled dynamically to fill viewport)
  const sharedGeo = useMemo(() => new THREE.PlaneGeometry(1, 1, 1, 1), []);

  // Placeholder 1x1 black pixel texture so shaders never render undefined samplers
  const blankTex = useMemo(() => {
    const data = new Uint8Array([2, 4, 8, 255]);
    const t = new THREE.DataTexture(data, 1, 1);
    t.needsUpdate = true;
    return t;
  }, []);

  // Six bespoke GLSL materials sharing the same loaded texture
  const materials = useMemo(
    () =>
      LAYER_CONFIGS.map(
        (cfg) =>
          new THREE.ShaderMaterial({
            vertexShader: LAYER_VERT,
            fragmentShader: LAYER_FRAG,
            uniforms: {
              uTexture: { value: blankTex },
              uImageSize: { value: new THREE.Vector2(1600, 900) },
              uPlaneSize: { value: new THREE.Vector2(16, 9) },
              uFocusBias: { value: new THREE.Vector2(focusBiasX, focusBiasY) },
              uTime: { value: 0 },
              uSep: { value: reducedMotion ? 0 : 1 },
              uLayerType: { value: cfg.type },
              uOpacity: { value: 1 },
            },
            transparent: true,
            depthWrite: cfg.type === 0,
            blending: cfg.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
          })
      ),
    [blankTex, focusBiasX, focusBiasY, reducedMotion]
  );

  // Load & cache textures safely
  const applyTexture = (tex: THREE.Texture) => {
    const img = tex.image as HTMLImageElement | undefined;
    if (img && img.width && img.height) {
      imgSizeRef.current.set(img.width, img.height);
    }
    materials.forEach((m) => {
      m.uniforms.uTexture.value = tex;
      m.uniforms.uImageSize.value.copy(imgSizeRef.current);
    });
  };

  useEffect(() => {
    let cancelled = false;
    activeUrlRef.current = imageUrl;

    const loadTex = (url: string) => {
      const cached = texCache.current.get(url);
      if (cached) {
        if (!cancelled) {
          applyTexture(cached);
          if (!reducedMotion) {
            // Replay a crisp holographic re-assembly pulse on switch!
            currentSep.current = Math.max(currentSep.current, 0.92);
            introTimer.current = 0;
          }
        }
        return;
      }

      const loader = new THREE.TextureLoader();
      loader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        texCache.current.set(url, tex);
        if (!cancelled && activeUrlRef.current === url) {
          applyTexture(tex);
          if (!reducedMotion) {
            currentSep.current = 1.0;
            introTimer.current = 0;
          }
        }
      });
    };

    loadTex(imageUrl);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl]);

  // Update focus bias whenever active specimen changes
  useEffect(() => {
    materials.forEach((m) => {
      m.uniforms.uFocusBias.value.set(focusBiasX, focusBiasY);
    });
  }, [focusBiasX, focusBiasY, materials]);

  // Proper GPU disposal on unmount
  useEffect(() => {
    const cache = texCache.current;
    return () => {
      sharedGeo.dispose();
      blankTex.dispose();
      materials.forEach((m) => m.dispose());
      cache.forEach((t) => t.dispose());
      cache.clear();
    };
  }, [sharedGeo, blankTex, materials]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.getElapsedTime();

    introTimer.current += dt;

    // Smooth pointer tracking
    smoothPtr.current.x = THREE.MathUtils.lerp(smoothPtr.current.x, pointerRef.current.x, dt * 4.5);
    smoothPtr.current.y = THREE.MathUtils.lerp(smoothPtr.current.y, pointerRef.current.y, dt * 4.5);

    const scrollOut = scrollOutProgress ? scrollOutProgress.current : 0;

    // Determine target separation:
    // - If user explicitly chooses "exploded" -> hold full 1.0 wide layered view
    // - Otherwise, during the first ~0.75s of load / specimen switch, hold wide holographic separation
    //   then self-assemble smoothly down to 0.0 (pixel-locked exact image!)
    // - As the user scrolls out of the hero, gently re-separate layers in Z!
    let targetSep = 0;
    if (reducedMotion) {
      targetSep = mode === 'exploded' ? 0.85 : 0;
    } else if (mode === 'exploded') {
      targetSep = 1.0;
    } else if (introTimer.current < 0.72) {
      targetSep = 0.96;
    } else {
      targetSep = Math.min(0.85, scrollOut * 0.95);
    }

    const lerpSpeed = targetSep < currentSep.current ? 1.85 : 3.2;
    currentSep.current = THREE.MathUtils.lerp(
      currentSep.current,
      targetSep,
      reducedMotion ? 1 : dt * lerpSpeed
    );

    const sep = currentSep.current;

    // Compute plane scale to generously cover viewport (even when tilted / exploded!)
    const planeW = viewport.width * (1.12 + sep * 0.06);
    const planeH = viewport.height * (1.12 + sep * 0.06);

    // Subtle dramatic 3D showcase tilt so the Z-separation of all 6 layers reads immediately!
    if (groupRef.current) {
      const autoAngleY = sep * 0.24 * Math.sin(t * 0.48 + 0.55);
      const autoAngleX = sep * 0.09 * Math.cos(t * 0.36);
      const ptrTiltY = smoothPtr.current.x * (0.075 + sep * 0.26);
      const ptrTiltX = -smoothPtr.current.y * (0.055 + sep * 0.18);

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        autoAngleY + ptrTiltY,
        dt * 4
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        autoAngleX + ptrTiltX,
        dt * 4
      );
      // Slight pull-back while exploded so no floating edges clip outside the screen
      const targetGroupScale = 1.0 - sep * 0.13 + scrollOut * 0.12;
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetGroupScale, dt * 3.5);
      groupRef.current.scale.setScalar(s);
    }

    LAYER_CONFIGS.forEach((cfg, i) => {
      const mesh = meshRefs.current[i];
      const mat = materials[i];
      if (!mesh || !mat) return;

      mesh.scale.set(planeW, planeH, 1);

      // Gentle Z-separation + subtle opposing lateral drift while exploded; snaps to exact 0,0,0 when locked!
      const zBreath = sep > 0.02 ? Math.sin(t * 1.1 + i * 0.7) * 0.04 * sep : 0;
      mesh.position.set(
        cfg.xyDrift[0] * sep * viewport.width * 0.24,
        cfg.xyDrift[1] * sep * viewport.height * 0.24,
        cfg.zOffset * sep * 1.35 + zBreath
      );

      mat.uniforms.uTime.value = t;
      mat.uniforms.uSep.value = sep;
      mat.uniforms.uPlaneSize.value.set(planeW, planeH);
      mat.uniforms.uOpacity.value = fadeAlpha.current;
    });
  });

  return (
    <group ref={groupRef}>
      {LAYER_CONFIGS.map((cfg, i) => (
        <mesh
          key={cfg.type}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          geometry={sharedGeo}
          material={materials[i]}
          renderOrder={cfg.type}
        />
      ))}
    </group>
  );
};

class StageErrorBoundary extends Component<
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

export const HolographicLayersStage: React.FC<HolographicLayersStageProps> = ({
  imageUrl,
  alt,
  mode,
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
      <StageErrorBoundary fallback={staticFallback}>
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
          <HolographicLayerRig
            imageUrl={imageUrl}
            mode={mode}
            scrollOutProgress={scrollOutProgress}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
            focusBiasX={focusBiasX}
            focusBiasY={focusBiasY}
          />
        </Canvas>
      </StageErrorBoundary>
    </div>
  );
};
