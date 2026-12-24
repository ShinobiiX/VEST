import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface RevealTitleProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  delay?: number;
}

export const RevealTitle: React.FC<RevealTitleProps> = ({
  text,
  className = '',
  as = 'h2',
  delay = 0,
}) => {
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, wi) => (
        <span key={`${word}-${wi}`} className="inline-block overflow-hidden mr-[0.22em] align-bottom pb-[0.04em]">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '112%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
              duration: 0.78,
              delay: delay + wi * 0.045,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

interface MagneticActionProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}

export const MagneticAction: React.FC<MagneticActionProps> = ({
  children,
  className = '',
  href,
  onClick,
  type = 'button',
  ariaLabel,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setOffset({
      x: (e.clientX - (r.left + r.width / 2)) * 0.18,
      y: (e.clientY - (r.top + r.height / 2)) * 0.18,
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className="inline-block transition-transform duration-200 ease-out will-change-transform"
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
    >
      {href ? (
        <a href={href} className={className} aria-label={ariaLabel} onClick={onClick}>
          {children}
        </a>
      ) : (
        <button type={type} className={className} aria-label={ariaLabel} onClick={onClick}>
          {children}
        </button>
      )}
    </div>
  );
};

export const IndexStamp: React.FC<{ num?: string; label: string; right?: string }> = ({
  num,
  label,
  right,
}) => (
  <div className="w-full flex items-center justify-between gap-4 border-b border-rule pb-3 mb-8 sm:mb-10">
    <div className="flex items-center gap-4">
      {num && (
        <span className="font-mono text-[11px] text-neon-blue tracking-[0.2em]">[{num}]</span>
      )}
      <span className="font-mono text-[11px] text-ice-white/85 tracking-[0.2em] uppercase">
        {label}
      </span>
    </div>
    {right && (
      <span className="hidden sm:inline font-mono text-[10px] text-muted-text tracking-[0.18em] uppercase">
        {right}
      </span>
    )}
  </div>
);

export const KineticRibbon: React.FC<{ items: string[] }> = ({ items }) => (
  <div className="relative w-full overflow-hidden border-y border-rule bg-void/80 backdrop-blur-sm py-3.5 select-none">
    <div className="flex w-max animate-marquee whitespace-nowrap">
      {[...items, ...items].map((item, i) => (
        <span key={i} className="inline-flex items-center gap-8 mr-8 font-mono text-[11px] tracking-[0.22em] text-ice-blue/80 uppercase">
          <span>{item}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-electric-blue" aria-hidden="true" />
        </span>
      ))}
    </div>
  </div>
);
