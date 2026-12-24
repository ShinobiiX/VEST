import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

export interface GlassSelectOption {
  value: string;
  label: string;
}

interface GlassSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: GlassSelectOption[];
  placeholder?: string;
  leadingIcon?: React.ReactNode;
  ariaLabel: string;
}

export const GlassSelect: React.FC<GlassSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select',
  leadingIcon,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`w-full h-full rounded-2xl border px-4 py-3 flex items-center justify-between gap-2.5 text-left text-sm transition-all duration-200 cursor-pointer ${
          open
            ? 'bg-obsidian border-neon-blue text-ice-white shadow-[0_0_24px_-8px_rgba(0,184,255,0.65)]'
            : 'bg-obsidian/90 border-rule hover:border-rule-strong text-ice-white'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {leadingIcon && (
            <span className="text-neon-blue shrink-0">{leadingIcon}</span>
          )}
          <span className="truncate font-medium">
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-ice-blue/75 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-neon-blue' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl p-1.5 border border-rule-strong bg-[linear-gradient(155deg,#081D46_0%,#030916_65%,#02050B_100%)] backdrop-blur-2xl shadow-[0_28px_70px_-16px_rgba(0,0,0,0.95),0_0_32px_-16px_rgba(10,108,255,0.45)] max-h-64 overflow-y-auto no-scrollbar"
          >
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-electric-blue/25 text-ice-white font-medium'
                        : 'text-ice-blue/80 hover:bg-midnight-blue/65 hover:text-ice-white'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {active && <Check className="w-3.5 h-3.5 text-neon-blue shrink-0" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};
