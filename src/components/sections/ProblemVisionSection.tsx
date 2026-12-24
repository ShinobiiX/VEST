import React from 'react';
import { ProblemAutopsyStage } from './ProblemAutopsyStage';
import { SolutionBentoSection } from './SolutionBentoSection';

export const ProblemVisionSection: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  return (
    <section
      id="problem"
      className="relative z-20 overflow-x-clip bg-[radial-gradient(ellipse_75%_55%_at_18%_22%,#0A2150_0%,#040A18_52%,#020408_100%)]"
    >
      {/* Chapter 01 — Monumental Unboxed 3D Exploded Architectural Autopsy */}
      <ProblemAutopsyStage reducedMotion={reducedMotion} />

      {/* Chapter 02 — Deep Sapphire Convergence Bento + Optical Digital Twin Scanner */}
      <SolutionBentoSection reducedMotion={reducedMotion} />
    </section>
  );
};
