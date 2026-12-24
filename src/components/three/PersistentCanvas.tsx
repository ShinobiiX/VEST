import React, { Component, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { VestCadastreTerrain } from './VestCadastreTerrain';
import { ExperienceProfile } from '../../hooks/useExperienceProfile';

class CanvasErrorBoundary extends Component<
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

const CadastreFallback: React.FC = () => (
  <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
    <div className="w-full h-full cadastre-grid bg-[radial-gradient(ellipse_68%_56%_at_72%_28%,rgba(10,108,255,0.36),transparent_64%),radial-gradient(ellipse_62%_52%_at_22%_78%,rgba(0,184,255,0.24),transparent_62%),linear-gradient(180deg,#020408_0%,#05163a_50%,#020408_100%)]" />
  </div>
);

export const PersistentCanvas: React.FC<{ profile: ExperienceProfile }> = ({ profile }) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  if (!profile.webglSupported) return <CadastreFallback />;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <CanvasErrorBoundary fallback={<CadastreFallback />}>
        <Canvas
          dpr={profile.lowPower ? [1, 1] : [1, 1.5]}
          camera={{ position: [0, 4.2, 14.2], fov: 46, near: 0.1, far: 60 }}
          frameloop={hidden ? 'demand' : 'always'}
          gl={{
            antialias: !profile.lowPower,
            alpha: false,
            powerPreference: 'high-performance',
          }}
        >
          <VestCadastreTerrain
            lowPower={profile.lowPower}
            reducedMotion={profile.reducedMotion}
          />
        </Canvas>
      </CanvasErrorBoundary>
      {/* Subtle fine grain layer for cinema-grade gradient banding prevention */}
      <div className="grain-layer absolute inset-0 pointer-events-none" />
    </div>
  );
};
