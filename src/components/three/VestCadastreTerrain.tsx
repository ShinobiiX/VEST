import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { cadastreState } from '../../utils/scrollState';

// ─────────────────────────────────────────────────────────────────────────────
// 1. SILK CAUSTIC SAPPHIRE & VOLUMETRIC HORIZON SHADER (WebGL1 & 2 Safe)
//    Deep obsidian contrast + liquid glass light ribbons + anti-banding dither
// ─────────────────────────────────────────────────────────────────────────────
const AURORA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9995, 1.0);
  }
`;

const AURORA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform vec2 uMouse;
  uniform float uAspect;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);

    float t = uTime * 0.16 + uVelocity * 0.18;
    vec2 drift = vec2(uScroll * 0.38 + uMouse.x * 0.14, -uScroll * 0.52 - uMouse.y * 0.11);

    // Two-pass domain-warped FBM for flowing liquid-glass silk ribbons
    vec2 q = vec2(
      fbm(p * 1.45 + drift + vec2(0.0, t * 0.72)),
      fbm(p * 1.45 + drift + vec2(5.2, 1.3 - t * 0.58))
    );
    vec2 r = vec2(
      fbm(p * 1.25 + 2.6 * q + vec2(1.7, 9.2) + t * 0.40),
      fbm(p * 1.25 + 2.6 * q + vec2(8.3, 2.8) - t * 0.30)
    );
    float f = fbm(p * 1.15 + 2.2 * r);

    // Crisp silk caustic filaments via folded ridge inversion (high-craft specular bands)
    float ridge1 = 1.0 - abs(sin((p.x * 1.6 - p.y * 1.2 + q.x * 2.1 + r.y * 1.5) * 3.1 + t * 0.6));
    float silk1 = pow(clamp(ridge1, 0.0001, 1.0), 7.0);

    float ridge2 = 1.0 - abs(sin((p.x * 0.9 + p.y * 1.8 - q.y * 1.9 + f * 2.4) * 2.7 - t * 0.45));
    float silk2 = pow(clamp(ridge2, 0.0001, 1.0), 10.0);

    // Subtle organic iso-contour elevation threads
    float contour = abs(fract(f * 8.0 + uScroll * 2.2) - 0.5);
    float contourLine = 1.0 - smoothstep(0.0, 0.022, contour);

    // Palette — ultra-deep obsidian black for dramatic contrast against electric accents
    vec3 colObsidian = vec3(0.004, 0.008, 0.022);
    vec3 colMidnight = vec3(0.015, 0.055, 0.165);
    vec3 colRoyal    = vec3(0.032, 0.195, 0.580);
    vec3 colElectric = vec3(0.040, 0.450, 1.000);
    vec3 colCyan     = vec3(0.000, 0.800, 1.000);
    vec3 colIce      = vec3(0.760, 0.930, 1.000);

    // Smooth atmospheric color shift across page scroll chapters
    float mood = 0.5 + 0.5 * sin(uScroll * 6.2831 - 0.9);
    vec3 accentA = mix(colElectric, vec3(0.08, 0.32, 0.98), mood);
    vec3 accentB = mix(colCyan, vec3(0.32, 0.82, 1.0), mood * 0.6);

    // Base obsidian -> velvet midnight -> sapphire depth field
    vec3 col = mix(colObsidian, colMidnight, smoothstep(0.18, 0.72, f));
    col = mix(col, colRoyal, smoothstep(0.45, 0.92, f) * (0.55 + length(q) * 0.4));

    // Incandescent silk caustic light bands
    col += accentA * silk1 * (0.44 + uVelocity * 0.25);
    col += accentB * silk2 * (0.38 + uVelocity * 0.22);
    col += colIce * pow(max(silk1 * silk2, 0.0001), 0.65) * 0.28;

    // Fine architectural contour filaments
    col += accentB * contourLine * smoothstep(0.34, 0.80, f) * (0.12 + uVelocity * 0.10);

    // Luminous atmospheric horizon crest where sky meets the 3D terrain plane
    float horizonY = 0.36 + 0.06 * sin(uScroll * 3.1415);
    float hBand = exp(-pow((uv.y - horizonY) * 6.2, 2.0));
    col += mix(colRoyal, accentA, 0.55) * hBand * 0.38;
    float hCore = exp(-pow((uv.y - horizonY) * 26.0, 2.0));
    col += accentB * hCore * 0.26;

    // Dual diagonal volumetric god-ray sweeps
    float rayAngle = (p.x * 0.72 + p.y * 0.58) * 3.6 - uTime * 0.09 - uScroll * 1.6;
    float rayA = pow(max(0.5 + 0.5 * sin(rayAngle + f * 1.4), 0.0001), 7.0);
    float rayB = pow(max(0.5 + 0.5 * sin(rayAngle * 0.65 + 2.1 - f * 1.1), 0.0001), 9.0);
    col += accentA * rayA * 0.16 * smoothstep(0.0, 0.9, uv.y);
    col += accentB * rayB * 0.11 * smoothstep(0.0, 0.9, uv.y);

    // Cursor-linked optical radial lens flare
    vec2 mPos = uMouse * vec2(0.5 * uAspect, 0.5);
    float mDist = length(p - mPos);
    col += mix(accentA, accentB, 0.5) * exp(-mDist * mDist * 5.2) * 0.24;
    col += colIce * exp(-mDist * mDist * 28.0) * 0.10;

    // Deep cinematic edge vignette
    float vig = smoothstep(1.18, 0.24, length(uv - vec2(0.5)) * 1.05);
    col *= mix(0.46, 1.06, vig);

    // Subtle per-pixel dither to eliminate 8-bit gradient banding
    col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.008;

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// 2. ARCHITECTURAL TERRAIN GRID + EXPANDING SONAR PULSE WAVES
// ─────────────────────────────────────────────────────────────────────────────
const GRID_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying vec2 vPos;
  varying float vElev;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.21 + uTime * 0.48 + uScroll * 3.8) * 0.85;
    float w2 = cos(pos.y * 0.20 - uTime * 0.40) * 0.72;
    float ripple = sin(length(pos.xy) * 0.55 - uTime * 0.9) * 0.22;
    float md = length(pos.xy - uMouse * vec2(11.0, 9.0));
    float lift = exp(-md * md * 0.045) * 1.25;
    pos.z += w1 + w2 + ripple + lift;
    vElev = pos.z;
    vPos = pos.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const GRID_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  varying vec2 vUv;
  varying vec2 vPos;
  varying float vElev;

  float lineMask(vec2 uv, float freq, float width) {
    vec2 g = abs(fract(uv * freq - 0.5) - 0.5);
    return 1.0 - smoothstep(width * 0.22, width, min(g.x, g.y));
  }

  void main() {
    vec2 shifted = vUv + vec2(0.0, uScroll * 0.45);
    float fine  = lineMask(shifted, 30.0, 0.032);
    float major = lineMask(shifted, 6.0, 0.022);

    // Sweeping horizontal lidar pulse
    float sweep = fract(uTime * 0.13 + uScroll * 1.3);
    float lidar = exp(-pow((vUv.y - sweep) * 15.0, 2.0));

    // Expanding radial sonar ring emanating from scene center
    float dist = length(vPos);
    float sonarPhase = fract(uTime * 0.18 + uScroll * 0.75) * 26.0;
    float sonar = exp(-pow((dist - sonarPhase) * 0.75, 2.0));

    // Subtle elevation crest illumination
    float elevGlow = smoothstep(-0.2, 1.5, vElev);

    vec3 col = vec3(0.04, 0.36, 0.98) * fine * 0.50;
    col += vec3(0.00, 0.76, 1.00) * major * 0.85;
    col += vec3(0.58, 0.92, 1.00) * (fine * 0.8 + major) * lidar * (1.35 + uVelocity * 0.65);
    col += vec3(0.00, 0.84, 1.00) * (fine * 0.4 + major * 1.1) * sonar * 0.85;
    col += vec3(0.06, 0.44, 1.00) * elevGlow * 0.18;

    float fade = smoothstep(26.0, 2.5, dist);
    float alpha = clamp((fine * 0.42 + major * 0.78 + lidar * 0.42 + sonar * 0.40) * fade, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// 3. CUSTOM GLSL SOFT-GLOW BOKEH PARTICLE STRATA (No raw square pixels!)
// ─────────────────────────────────────────────────────────────────────────────
const BOKEH_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aPhase;
  attribute float aScale;
  varying float vTwinkle;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vTwinkle = 0.55 + 0.45 * sin(uTime * 1.7 + aPhase);
    gl_PointSize = uSize * aScale * uPixelRatio * (18.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BOKEH_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vTwinkle;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = exp(-d * d * 24.0);
    float halo = pow(max(0.0001, 1.0 - d * 2.0), 2.4);
    float intensity = (core * 1.1 + halo * 0.45) * vTwinkle;
    vec3 col = mix(uColor, vec3(0.88, 0.96, 1.0), core * 0.65);
    gl_FragColor = vec4(col, intensity * uOpacity);
  }
`;

interface BokehStratumProps {
  count: number;
  spread: [number, number, number];
  size: number;
  color: string;
  opacity: number;
  speed: number;
}

const BokehStratum: React.FC<BokehStratumProps> = ({
  count,
  spread,
  size,
  color,
  opacity,
  speed,
}) => {
  const ref = useRef<THREE.Points>(null);
  const { gl } = useThree();

  const { geo, mat } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    const scale = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread[0];
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2] - 2.5;
      phase[i] = Math.random() * Math.PI * 2;
      scale[i] = 0.55 + Math.random() * 1.25;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    g.setAttribute('aScale', new THREE.BufferAttribute(scale, 1));

    const m = new THREE.ShaderMaterial({
      vertexShader: BOKEH_VERT,
      fragmentShader: BOKEH_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: size },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.5) },
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo: g, mat: m };
  }, [count, spread, size, color, opacity, gl]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    mat.uniforms.uTime.value = t;
    if (!ref.current) return;
    ref.current.rotation.y = t * speed * 0.065 + cadastreState.mouseX * speed * 0.16;
    ref.current.position.y = Math.sin(t * 0.3 * speed) * 0.7 + cadastreState.scrollProgress * speed * 3.6;
    ref.current.position.x = -cadastreState.mouseX * speed * 1.0;
  });

  return <points ref={ref} geometry={geo} material={mat} />;
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. 3D CONNECTED PROTOCOL CONSTELLATION LATTICE (Nodes + Luminous Filaments)
// ─────────────────────────────────────────────────────────────────────────────
const SignalConstellation: React.FC<{ lowPower: boolean }> = ({ lowPower }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { gl } = useThree();

  const { lineGeo, lineMat, nodeGeo, nodeMat } = useMemo(() => {
    const nodeCount = lowPower ? 26 : 44;
    const nodes: THREE.Vector3[] = [];
    const positions = new Float32Array(nodeCount * 3);
    const phases = new Float32Array(nodeCount);
    const scales = new Float32Array(nodeCount);

    for (let i = 0; i < nodeCount; i++) {
      // Arrange in a wide sweeping elliptical halo behind the hero/content plane
      const angle = (i / nodeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const radius = 5.5 + Math.random() * 11.5;
      const x = Math.cos(angle) * radius * 1.35;
      const y = (Math.random() - 0.42) * 8.5;
      const z = Math.sin(angle) * radius * 0.65 - 6.5;
      nodes.push(new THREE.Vector3(x, y, z));
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      phases[i] = Math.random() * Math.PI * 2;
      scales[i] = 0.75 + Math.random() * 0.9;
    }

    const segments: number[] = [];
    const maxDist = lowPower ? 6.8 : 6.4;
    for (let i = 0; i < nodeCount; i++) {
      let links = 0;
      for (let j = i + 1; j < nodeCount && links < 3; j++) {
        if (nodes[i].distanceTo(nodes[j]) < maxDist) {
          segments.push(
            nodes[i].x,
            nodes[i].y,
            nodes[i].z,
            nodes[j].x,
            nodes[j].y,
            nodes[j].z
          );
          links++;
        }
      }
    }

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.Float32BufferAttribute(segments, 3));
    const lMat = new THREE.LineBasicMaterial({
      color: '#0A84FF',
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const nGeo = new THREE.BufferGeometry();
    nGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    nGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    nGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    const nMat = new THREE.ShaderMaterial({
      vertexShader: BOKEH_VERT,
      fragmentShader: BOKEH_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 18 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.5) },
        uColor: { value: new THREE.Color('#00D0FF') },
        uOpacity: { value: 0.78 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { lineGeo: lGeo, lineMat: lMat, nodeGeo: nGeo, nodeMat: nMat };
  }, [lowPower, gl]);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
      lineMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
    };
  }, [lineGeo, lineMat, nodeGeo, nodeMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    nodeMat.uniforms.uTime.value = t;
    lineMat.opacity = 0.16 + Math.min(Math.abs(cadastreState.scrollVelocity), 1.0) * 0.18 + Math.sin(t * 0.9) * 0.03;

    if (!groupRef.current) return;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      t * 0.035 + cadastreState.mouseX * 0.18 + cadastreState.scrollProgress * 0.85,
      dt * 2.2
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      cadastreState.mouseY * 0.08 + Math.sin(cadastreState.scrollProgress * Math.PI) * 0.12,
      dt * 2.0
    );
  });

  return (
    <group ref={groupRef}>
      <lineSegments geometry={lineGeo} material={lineMat} />
      <points geometry={nodeGeo} material={nodeMat} />
    </group>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 5. PRECISION 3D ORBITAL PROTOCOL GYRO-RINGS (Architectural Scale Horizons)
// ─────────────────────────────────────────────────────────────────────────────
const ProtocolGyroRings: React.FC = () => {
  const outerRef = useRef<THREE.Mesh>(null);
  const midRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const tracerRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const p = cadastreState.scrollProgress;

    if (outerRef.current) {
      outerRef.current.rotation.z = t * 0.06 + p * Math.PI * 0.8;
      outerRef.current.rotation.x = THREE.MathUtils.lerp(
        outerRef.current.rotation.x,
        1.18 + cadastreState.mouseY * 0.14,
        dt * 2.0
      );
    }
    if (midRef.current) {
      midRef.current.rotation.z = -t * 0.11 - p * Math.PI * 1.1;
      midRef.current.rotation.y = THREE.MathUtils.lerp(
        midRef.current.rotation.y,
        0.35 + cadastreState.mouseX * 0.25,
        dt * 2.0
      );
    }
    if (innerRef.current) {
      innerRef.current.rotation.z = t * 0.18 + cadastreState.activeLayer * 0.45;
      innerRef.current.rotation.x = 1.05 + Math.sin(t * 0.3) * 0.1;
    }
    if (tracerRef.current) {
      tracerRef.current.rotation.z = t * 0.38 + p * 2.5;
    }
  });

  return (
    <group position={[0, -0.35, -7.2]}>
      {/* Giant outer precision architectural horizon ring */}
      <mesh ref={outerRef} rotation={[1.18, 0.2, 0]}>
        <torusGeometry args={[9.4, 0.025, 10, 128]} />
        <meshBasicMaterial
          color="#0A6CFF"
          transparent
          opacity={0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Luminous traveling arc segment on outer ring */}
      <mesh ref={tracerRef} rotation={[1.18, 0.2, 0]}>
        <torusGeometry args={[9.4, 0.065, 10, 64, Math.PI * 0.32]} />
        <meshBasicMaterial
          color="#00D0FF"
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Counter-rotating mid orbital plane */}
      <mesh ref={midRef} rotation={[1.38, 0.35, 0.5]}>
        <torusGeometry args={[6.9, 0.02, 10, 112]} />
        <meshBasicMaterial
          color="#00B8FF"
          transparent
          opacity={0.26}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Inner tilted telemetry ring responding to Proof of Ownership active layer */}
      <mesh ref={innerRef} rotation={[1.05, -0.3, 0]}>
        <torusGeometry args={[4.4, 0.018, 8, 80, Math.PI * 1.4]} />
        <meshBasicMaterial
          color="#8ED8FF"
          transparent
          opacity={0.38}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPOSITE SCENE
// ─────────────────────────────────────────────────────────────────────────────
export const VestCadastreTerrain: React.FC<{
  lowPower?: boolean;
  reducedMotion?: boolean;
}> = ({ lowPower = false, reducedMotion = false }) => {
  const { camera, size } = useThree();
  const smoothed = useRef({ scroll: 0, mx: 0, my: 0, vel: 0 });

  const auroraMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: AURORA_VERT,
        fragmentShader: AURORA_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uScroll: { value: 0 },
          uVelocity: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uAspect: { value: Math.max(size.width / Math.max(size.height, 1), 1.0) },
        },
        depthTest: false,
        depthWrite: false,
      }),
    []
  );

  const gridMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GRID_VERT,
        fragmentShader: GRID_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uScroll: { value: 0 },
          uVelocity: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const gridGeo = useMemo(
    () => new THREE.PlaneGeometry(52, 52, lowPower ? 48 : 84, lowPower ? 48 : 84),
    [lowPower]
  );

  useEffect(() => {
    auroraMat.uniforms.uAspect.value = Math.max(size.width / Math.max(size.height, 1), 1.0);
  }, [size.width, size.height, auroraMat]);

  useEffect(() => {
    return () => {
      auroraMat.dispose();
      gridMat.dispose();
      gridGeo.dispose();
    };
  }, [auroraMat, gridMat, gridGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.getElapsedTime();

    smoothed.current.scroll = THREE.MathUtils.lerp(
      smoothed.current.scroll,
      cadastreState.scrollProgress,
      dt * 4.5
    );
    smoothed.current.mx = THREE.MathUtils.lerp(smoothed.current.mx, cadastreState.mouseX, dt * 3.5);
    smoothed.current.my = THREE.MathUtils.lerp(smoothed.current.my, cadastreState.mouseY, dt * 3.5);
    smoothed.current.vel = THREE.MathUtils.lerp(
      smoothed.current.vel,
      Math.min(Math.abs(cadastreState.scrollVelocity), 1.6),
      dt * 5.0
    );
    cadastreState.scrollVelocity *= Math.pow(0.08, dt);

    const p = smoothed.current.scroll;

    auroraMat.uniforms.uTime.value = t;
    auroraMat.uniforms.uScroll.value = p;
    auroraMat.uniforms.uVelocity.value = smoothed.current.vel;
    auroraMat.uniforms.uMouse.value.set(smoothed.current.mx, smoothed.current.my);

    gridMat.uniforms.uTime.value = t;
    gridMat.uniforms.uScroll.value = p;
    gridMat.uniforms.uVelocity.value = smoothed.current.vel;
    gridMat.uniforms.uMouse.value.set(smoothed.current.mx, smoothed.current.my);

    // Smooth cinematic camera glide sweeping through depth along scroll
    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      smoothed.current.mx * 2.1 + Math.sin(p * Math.PI * 2) * 1.4,
      dt * 2.1
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      3.8 + Math.sin(p * Math.PI) * 3.4 - smoothed.current.my * 0.9,
      dt * 2.1
    );
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      13.6 - Math.cos(p * Math.PI * 2) * 2.1,
      dt * 2.1
    );
    camera.lookAt(0, -1.6, -4.6);
  });

  return (
    <>
      {/* 1. Silk caustic sapphire FBM horizon & volumetric god-rays */}
      <mesh renderOrder={-10} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <primitive object={auroraMat} attach="material" />
      </mesh>

      {/* 2. Architectural topographic wave floor with expanding sonar rings */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -3.4, -4.6]}
        geometry={gridGeo}
        material={gridMat}
      />

      {/* 3. Monumental tilted 3D orbital protocol gyro-rings */}
      <ProtocolGyroRings />

      {/* 4. Connected spatial constellation lattice */}
      <SignalConstellation lowPower={lowPower} />

      {/* 5. Three-depth soft-glow circular bokeh particle strata */}
      <BokehStratum
        count={lowPower ? 70 : 150}
        spread={[30, 17, 16]}
        size={9}
        color="#2F80FF"
        opacity={0.44}
        speed={0.22}
      />
      <BokehStratum
        count={lowPower ? 45 : 95}
        spread={[22, 13, 12]}
        size={13}
        color="#00C4FF"
        opacity={0.58}
        speed={0.55}
      />
      <BokehStratum
        count={lowPower ? 18 : 36}
        spread={[16, 10, 9]}
        size={20}
        color="#A6E4FF"
        opacity={0.46}
        speed={0.95}
      />
    </>
  );
};
