import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface DigitalTwinWipeProps {
  value?: number;
  onChange?: (pct: number) => void;
}

export const DigitalTwinWipe: React.FC<DigitalTwinWipeProps> = ({ value, onChange }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [internalPct, setInternalPct] = useState(52);
  const dragging = useRef(false);

  const pct = value !== undefined ? value : internalPct;
  const setPct = (next: number) => {
    const clamped = Math.max(4, Math.min(96, next));
    if (value === undefined) setInternalPct(clamped);
    onChange?.(clamped);
  };

  const updateFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPct(next);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
      className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-3xl overflow-hidden select-none touch-none border border-ice-blue/30 bg-void cursor-ew-resize group shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)]"
      role="slider"
      aria-label="Compare architectural blueprint with luminous digital twin"
      aria-valuemin={4}
      aria-valuemax={96}
      aria-valuenow={Math.round(pct)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') setPct(pct - 4);
        if (e.key === 'ArrowRight') setPct(pct + 4);
      }}
    >
      {/* RIGHT / BASE LAYER: Luminous On-Chain Digital Twin */}
      <img
        src="/assets/digital-twin.jpg"
        alt="Luminous blue holographic digital twin building representing on-chain verified property"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover brightness-[0.88] contrast-[1.12]"
      />
      <div className="absolute inset-0 bg-gradient-to-tr from-void/70 via-transparent to-electric-blue/25 pointer-events-none" />

      {/* LEFT / CLIPPED LAYER: Architectural Blueprint Schematic */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
      >
        <img
          src="/assets/blueprint-structure.jpg"
          alt="Cyan architectural blueprint wireframe structure representing off-chain documentation"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover saturate-[0.65] brightness-[0.78] contrast-[1.15]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-void/55 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Labels */}
      <span className="absolute top-4 left-4 sm:top-6 sm:left-6 px-3.5 py-1.5 rounded-full bg-void/80 backdrop-blur-md border border-rule font-mono text-[10px] tracking-[0.18em] text-ice-white uppercase pointer-events-none">
        OFF-CHAIN // BLUEPRINT
      </span>
      <span className="absolute top-4 right-4 sm:top-6 sm:right-6 px-3.5 py-1.5 rounded-full bg-electric-blue/90 backdrop-blur-md border border-ice-blue/60 font-mono text-[10px] tracking-[0.18em] text-ice-white uppercase pointer-events-none">
        ON-CHAIN // DIGITAL TWIN
      </span>

      {/* Glowing Lidar Divider Line & Handle */}
      <div
        className="absolute top-0 bottom-0 w-[2px] bg-neon-blue shadow-[0_0_26px_rgba(0,184,255,0.95)] pointer-events-none"
        style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-void/90 border border-neon-blue shadow-[0_0_32px_rgba(0,184,255,0.75)] flex items-center justify-center text-ice-white transition-transform duration-200 group-hover:scale-110">
          <MoveHorizontal className="w-4 h-4" />
        </div>
      </div>

      {/* Subtle Bottom Live Ratio Readout */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-void/80 backdrop-blur-md border border-rule font-mono text-[10px] tracking-[0.16em] text-ice-blue uppercase pointer-events-none whitespace-nowrap tabular-nums">
        Drag to scan · {Math.round(pct)}% Off-Chain / {Math.round(100 - pct)}% On-Chain
      </div>
    </div>
  );
};
