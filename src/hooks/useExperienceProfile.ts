import { useEffect, useState } from 'react';

export interface ExperienceProfile {
  reducedMotion: boolean;
  isMobile: boolean;
  webglSupported: boolean;
  lowPower: boolean;
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function useExperienceProfile(): ExperienceProfile {
  const [profile, setProfile] = useState<ExperienceProfile>(() => {
    if (typeof window === 'undefined') {
      return {
        reducedMotion: false,
        isMobile: false,
        webglSupported: true,
        lowPower: false,
      };
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 1024;
    const cores = navigator.hardwareConcurrency || 4;
    return {
      reducedMotion,
      isMobile,
      webglSupported: detectWebGL(),
      lowPower: cores <= 4 || isMobile,
    };
  });

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleResize = () => {
      setProfile((prev) => ({
        ...prev,
        isMobile: window.innerWidth < 1024,
        lowPower: (navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 1024,
      }));
    };
    const handleMotion = (e: MediaQueryListEvent) => {
      setProfile((prev) => ({ ...prev, reducedMotion: e.matches }));
    };

    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotion);
    return () => {
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotion);
    };
  }, []);

  return profile;
}
