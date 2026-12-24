import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Handshake,
  Layers,
  Loader2,
  Mail,
  MessageSquare,
  Send,
  Tag,
  User,
} from 'lucide-react';
import { CONTACT_INFO, NAV_LINKS } from '../../data/vestData';
import {
  EnquirySubmissionError,
  submitPropertyEnquiry,
  validateEnquiryInput,
} from '../../services/enquiryService';
import { PropertyEnquiryResult } from '../../types/property';
import { IndexStamp } from '../ui/MotionPrimitives';
import { FaqSection } from './FaqSection';

interface TopicSpec {
  id: string;
  label: string;
  defaultSubject: string;
  summary: string;
  icon: typeof Layers;
}

const CONTACT_TOPICS: TopicSpec[] = [
  {
    id: 'Ecosystem',
    label: 'Ecosystem',
    defaultSubject: 'Ecosystem Collaboration — VEST',
    summary: 'Protocol integrations, builders, and community initiatives.',
    icon: Layers,
  },
  {
    id: 'Partnership',
    label: 'Partnership',
    defaultSubject: 'Strategic Partnership — VEST',
    summary: 'Institutional, financial, and real-world architectural alliances.',
    icon: Handshake,
  },
  {
    id: 'Marketplace',
    label: 'Marketplace',
    defaultSubject: 'Property Marketplace Inquiry — VEST',
    summary: 'Questions about future asset onboarding and digital representation.',
    icon: Building2,
  },
  {
    id: 'General',
    label: 'General',
    defaultSubject: "General Inquiry — Vinci's Estate",
    summary: 'Media, research documentation, and direct team communication.',
    icon: Mail,
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ClosingSection: React.FC<{ onNavigate: (href: string) => void }> = ({
  onNavigate,
}) => {
  const consoleRef = useRef<HTMLDivElement>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<string>(CONTACT_TOPICS[0].id);
  const [subject, setSubject] = useState(CONTACT_TOPICS[0].defaultSubject);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<PropertyEnquiryResult | null>(null);
  const [submittedMeta, setSubmittedMeta] = useState<{
    email: string;
    topic: string;
    time: string;
  } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const formStartedAtRef = useRef<number>(Date.now());

  const pickTopic = (spec: TopicSpec) => {
    setTopic(spec.id);
    setSubject(spec.defaultSubject);
    setErrors((prev) => ({ ...prev, subject: '' }));
  };

  // Live form readiness indicator (4 core fields -> 0..100%)
  const validity = useMemo(
    () => ({
      name: fullName.trim().length >= 2,
      email: EMAIL_RE.test(email.trim()),
      subject: subject.trim().length >= 3,
      message: message.trim().length >= 12,
    }),
    [fullName, email, subject, message]
  );

  const completedCount =
    (validity.name ? 1 : 0) +
    (validity.email ? 1 : 0) +
    (validity.subject ? 1 : 0) +
    (validity.message ? 1 : 0);
  const readinessPct = Math.round((completedCount / 4) * 100);
  const isReady = completedCount === 4;

  const handleConsoleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!consoleRef.current || e.pointerType !== 'mouse') return;
    const r = consoleRef.current.getBoundingClientRect();
    consoleRef.current.style.setProperty('--cx', `${((e.clientX - r.left) / r.width) * 100}%`);
    consoleRef.current.style.setProperty('--cy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateEnquiryInput({ fullName, email, subject, message });
    setErrors(validation);
    setSubmitError(null);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const res = await submitPropertyEnquiry({
        enquiryType: 'contact',
        topic,
        fullName: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        honeypot,
        startedAt: formStartedAtRef.current,
        sourceUrl: window.location.href,
        submittedAt: new Date().toISOString(),
      });
      const now = new Date();
      setSubmittedMeta({
        email: email.trim(),
        topic,
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      setResult(res);
      // Clear inputs only after backend confirms successful email delivery
      setFullName('');
      setEmail('');
      setMessage('');
      setSubject(CONTACT_TOPICS.find((t) => t.id === topic)?.defaultSubject || CONTACT_TOPICS[0].defaultSubject);
      formStartedAtRef.current = Date.now();
    } catch (err) {
      if (err instanceof EnquirySubmissionError && err.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send your message. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRef = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.referenceId);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const resetForm = () => {
    setResult(null);
    setSubmittedMeta(null);
    setFullName('');
    setEmail('');
    setMessage('');
    setTopic(CONTACT_TOPICS[0].id);
    setSubject(CONTACT_TOPICS[0].defaultSubject);
    setErrors({});
    setSubmitError(null);
    setCopiedRef(false);
    formStartedAtRef.current = Date.now();
  };

  return (
    <>
      <FaqSection onNavigate={onNavigate} />

      {/* Blazing Full-Bleed Zenith Finale with Unified Flagship Contact Console */}
      <section
        id="contact"
        className="relative z-20 py-28 lg:py-40 px-5 sm:px-8 lg:px-12 overflow-hidden border-t border-rule-strong bg-[#020408]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <img
            src="/assets/vest-horizon-finale.jpg"
            alt=""
            loading="lazy"
            className="w-full h-full object-cover object-bottom opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-void via-void/75 to-void/45" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_75%,rgba(10,108,255,0.3),transparent_72%)]" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto">
          <IndexStamp label="Direct Contact" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 lg:mb-16">
            <h2 className="font-display font-bold uppercase text-[clamp(2.8rem,8.4vw,8.2rem)] leading-[0.9] tracking-[-0.035em] text-ice-white">
              OWN THE
              <br />
              <span className="text-stroke-blue">PROTOCOL.</span>
            </h2>
            <p className="text-sm sm:text-base text-ice-white/75 max-w-md lg:text-right leading-relaxed lg:pb-2">
              Direct communication channel for collaborations, institutional briefings,
              and future property onboarding across Vinci&apos;s Estate.
            </p>
          </div>

          {/* UNIFIED DOUBLE-BEVELED ARCHITECTURAL CONTACT CONSOLE */}
          <div
            ref={consoleRef}
            onPointerMove={handleConsoleMove}
            className="group relative rounded-[32px] p-[1px] bg-[linear-gradient(135deg,rgba(244,247,255,0.52)_0%,rgba(0,184,255,0.42)_38%,rgba(10,108,255,0.22)_72%,rgba(142,216,255,0.45)_100%)] shadow-[0_44px_120px_-24px_rgba(0,0,0,0.94),0_0_90px_-34px_rgba(10,108,255,0.5)]"
          >
            <div className="relative rounded-[31px] overflow-hidden bg-[linear-gradient(150deg,rgba(7,22,52,0.9)_0%,rgba(2,6,14,0.96)_58%,rgba(5,16,38,0.94)_100%)] backdrop-blur-2xl grid grid-cols-1 lg:grid-cols-12">
              {/* Cursor-tracking sapphire spotlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"
                style={{
                  background:
                    'radial-gradient(560px circle at var(--cx, 50%) var(--cy, 40%), rgba(0, 184, 255, 0.14), transparent 64%)',
                }}
              />
              <div className="cadastre-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
              <div aria-hidden="true" className="pointer-events-none absolute top-5 left-5 w-5 h-5 border-t border-l border-neon-blue/60 rounded-tl-md z-20" />
              <div aria-hidden="true" className="pointer-events-none absolute bottom-5 right-5 w-5 h-5 border-b border-r border-neon-blue/60 rounded-br-md z-20" />

              {/* LEFT WING: Crest + Interactive Channel Directory + Status Ledger */}
              <div className="relative z-20 lg:col-span-5 p-7 sm:p-10 lg:p-12 border-b lg:border-b-0 lg:border-r border-rule flex flex-col justify-between gap-10 bg-void/45">
                <div className="flex flex-col gap-5">
                  <div className="flex items-center justify-between gap-3">
                    <img src="/assets/VEST%20Logo%20trans.png" alt="VEST" className="h-11 w-auto object-contain" />
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-ice-white leading-tight tracking-[-0.02em]">
                      Connect With Vinci&apos;s Estate.
                    </h3>
                    <p className="text-sm text-muted-text leading-relaxed mt-2.5">
                      Choose a department lane below to route your enquiry context straight
                      into the dispatch form.
                    </p>
                  </div>
                </div>

                {/* Clickable Department Lane Cards */}
                <div className="flex flex-col gap-2.5">
                  {CONTACT_TOPICS.slice(0, 3).map((item) => {
                    const active = topic === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => pickTopic(item)}
                        className={`w-full text-left rounded-2xl border p-4 flex items-start justify-between gap-3 transition-all duration-200 cursor-pointer ${
                          active
                            ? 'border-neon-blue/70 bg-gradient-to-r from-electric-blue/25 via-royal-blue/15 to-transparent shadow-[0_12px_32px_-16px_rgba(10,108,255,0.75)]'
                            : 'border-rule bg-obsidian/60 hover:border-rule-strong hover:bg-midnight-blue/40'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="min-w-0">
                            <span className="block font-display font-bold text-sm text-ice-white">
                              {item.label}
                            </span>
                            <span className="block text-xs text-muted-text leading-snug mt-0.5">
                              {item.summary}
                            </span>
                          </div>
                        </div>
                        <ArrowUpRight
                          className={`w-4 h-4 shrink-0 mt-0.5 transition-all ${
                            active ? 'text-neon-blue opacity-100' : 'text-muted-text opacity-30'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Official Contact & Social Ledger */}
                <div className="rounded-2xl border border-rule bg-void/70 divide-y divide-rule font-mono text-[11px]">
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-muted-text uppercase text-[9.5px]">Email</span>
                    <a
                      href={CONTACT_INFO.emailHref}
                      className="text-ice-white hover:text-neon-blue transition-colors truncate"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-muted-text uppercase text-[9.5px]">X (Twitter)</span>
                    <a
                      href={CONTACT_INFO.xUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ice-white hover:text-neon-blue transition-colors"
                    >
                      <span>{CONTACT_INFO.xHandle}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-neon-blue shrink-0" />
                    </a>
                  </div>
                </div>
              </div>

              {/* RIGHT WING: Precision Command Dispatch Form */}
              <div className="relative z-20 lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  {result ? (
                    <motion.div
                      key="receipt"
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="my-auto flex flex-col items-start gap-7 py-4"
                    >
                      {/* Elevated Confirmation Crest + Soft Ambient Halo */}
                      <div className="flex items-center gap-4">
                        <div className="relative flex items-center justify-center w-16 h-16">
                          <motion.span
                            aria-hidden="true"
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: [0.95, 1.22, 1.05], opacity: [0.4, 0.15, 0] }}
                            transition={{ duration: 1.8, ease: 'easeOut' }}
                            className="absolute inset-0 rounded-full border border-neon-blue"
                          />
                          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.28)_0%,transparent_72%)] blur-md" />
                          <div className="relative w-14 h-14 rounded-2xl bg-[linear-gradient(145deg,rgba(10,108,255,0.34)_0%,rgba(0,184,255,0.18)_100%)] border border-neon-blue/80 flex items-center justify-center text-ice-white shadow-[inset_0_1px_0_rgba(244,247,255,0.4),0_0_32px_rgba(0,184,255,0.38)]">
                            <CheckCircle2 className="w-7 h-7 text-neon-blue" />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-neon-blue uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-neon-blue shadow-[0_0_10px_rgba(0,184,255,1)]" />
                            Enquiry Confirmed
                          </span>
                          {submittedMeta?.time && (
                            <span className="font-mono text-[10px] text-muted-text tracking-[0.12em] uppercase tabular-nums">
                              Received at {submittedMeta.time}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Warm Executive Heading & Message */}
                      <div className="space-y-3 max-w-lg">
                        <h3 className="font-display font-bold text-3xl sm:text-4xl text-ice-white leading-[1.06] tracking-[-0.025em]">
                          Thank you for reaching out.
                        </h3>
                        <p className="text-sm sm:text-base text-ice-white/80 leading-relaxed">
                          Your message has been delivered directly to the{' '}
                          <span className="text-ice-white font-medium">VEST</span> team. We&apos;ll
                          review your enquiry and follow up with a personal response shortly.
                        </p>
                      </div>

                      {/* Refined Double-Beveled Summary Card */}
                      <div className="w-full rounded-2xl p-[1px] bg-[linear-gradient(135deg,rgba(142,216,255,0.38)_0%,rgba(0,184,255,0.16)_50%,rgba(10,108,255,0.28)_100%)]">
                        <div className="rounded-[15px] bg-[linear-gradient(155deg,rgba(6,18,44,0.88)_0%,rgba(2,5,12,0.96)_100%)] divide-y divide-rule">
                          {/* Reference ID Row */}
                          <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="block font-mono text-[9.5px] tracking-[0.16em] text-muted-text uppercase">
                                Reference ID
                              </span>
                              <span className="block font-mono text-sm sm:text-base text-ice-white font-medium tabular-nums mt-0.5">
                                {result.referenceId}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={handleCopyRef}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border font-mono text-[10px] tracking-[0.12em] uppercase transition-all cursor-pointer ${
                                copiedRef
                                  ? 'border-neon-blue bg-neon-blue/20 text-neon-blue'
                                  : 'border-rule-strong bg-void/75 text-ice-blue hover:border-neon-blue hover:text-ice-white'
                              }`}
                            >
                              {copiedRef ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy ID</span>
                                </>
                              )}
                            </button>
                          </div>

                          {/* Topic & Confirmation Email Status */}
                          <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <span className="block font-mono text-[9.5px] tracking-[0.16em] text-muted-text uppercase">
                                Topic
                              </span>
                              <span className="block text-sm font-medium text-ice-white mt-0.5">
                                {submittedMeta?.topic || topic}
                              </span>
                            </div>

                            <div>
                              <span className="block font-mono text-[9.5px] tracking-[0.16em] text-muted-text uppercase">
                                Confirmation Copy
                              </span>
                              <span className="block text-sm text-ice-blue mt-0.5 truncate">
                                {result.confirmationSent
                                  ? submittedMeta?.email
                                    ? `Sent to ${submittedMeta.email}`
                                    : 'Sent to your inbox'
                                  : 'Team notified (copy unavailable)'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Balanced Action Row */}
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={resetForm}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-6 py-3 font-mono text-[11px] font-semibold tracking-[0.14em] text-void uppercase shadow-[0_0_26px_-6px_rgba(0,184,255,0.6)] hover:brightness-110 transition-all cursor-pointer"
                        >
                          <span>Send Another Message</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onNavigate('/properties')}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-rule-strong bg-void/75 hover:border-neon-blue hover:bg-electric-blue/15 px-5 py-3 font-mono text-[11px] tracking-[0.12em] text-ice-white uppercase transition-colors cursor-pointer"
                        >
                          <span>Explore Properties</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-neon-blue" />
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleSubmit}
                      noValidate
                      className="flex flex-col gap-6 h-full justify-between"
                    >
                      {/* Top Telemetry + Live Field Readiness Meter */}
                      <div className="flex flex-col gap-4 pb-5 border-b border-rule">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] uppercase text-ice-white min-h-[16px]">
                            {isReady && (
                              <>
                                <span className="w-2 h-2 rounded-full bg-neon-blue shadow-[0_0_12px_rgba(0,184,255,1)]" />
                                Ready to Transmit
                              </>
                            )}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.16em] text-neon-blue tabular-nums uppercase">
                            {readinessPct}% Complete
                          </span>
                        </div>

                        <div className="w-full h-[3px] rounded-full bg-rule overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-electric-blue via-neon-blue to-ice-white shadow-[0_0_14px_rgba(0,184,255,0.85)]"
                            animate={{ width: `${readinessPct}%` }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </div>

                        {/* Animated Topic Pill Tabs */}
                        <div className="flex flex-wrap gap-2 pt-1">
                          {CONTACT_TOPICS.map((item) => {
                            const active = topic === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => pickTopic(item)}
                                className={`relative px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                                  active
                                    ? 'text-void font-semibold'
                                    : 'border border-rule bg-void/70 text-muted-text hover:text-ice-white hover:border-rule-strong'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="contact-topic-pill"
                                    className="absolute inset-0 rounded-full bg-neon-blue shadow-[0_0_18px_rgba(0,184,255,0.55)]"
                                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                                  />
                                )}
                                <span className="relative z-10">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <input
                        type="text"
                        name="company_website"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                        className="hidden"
                        aria-hidden="true"
                      />

                      {/* Inputs Stack */}
                      <div className="flex flex-col gap-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Full Name */}
                          <label className="flex flex-col gap-2">
                            <span className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase">
                              <span className="text-ice-blue">01 // Full Name *</span>
                              {validity.name && <Check className="w-3.5 h-3.5 text-neon-blue" />}
                            </span>
                            <div
                              className={`flex items-center gap-3 rounded-2xl border bg-void/75 px-4 transition-all duration-200 ${
                                errors.fullName
                                  ? 'border-rose-400/75 shadow-[0_0_20px_-8px_rgba(251,113,133,0.7)]'
                                  : validity.name
                                  ? 'border-neon-blue/50 focus-within:border-neon-blue focus-within:shadow-[0_0_28px_-8px_rgba(0,184,255,0.75)]'
                                  : 'border-rule hover:border-rule-strong focus-within:border-neon-blue focus-within:shadow-[0_0_28px_-8px_rgba(0,184,255,0.75)]'
                              }`}
                            >
                              <User className="w-4 h-4 text-neon-blue/80 shrink-0" />
                              <input
                                type="text"
                                required
                                value={fullName}
                                onChange={(e) => {
                                  setFullName(e.target.value);
                                  setErrors((prev) => ({ ...prev, fullName: '' }));
                                }}
                                placeholder="Your full name"
                                className="w-full bg-transparent py-3.5 text-sm sm:text-[15px] text-ice-white placeholder-muted-text/50 focus:outline-none"
                              />
                            </div>
                            {errors.fullName && (
                              <span className="font-mono text-[10px] text-rose-400">
                                {errors.fullName}
                              </span>
                            )}
                          </label>

                          {/* Email */}
                          <label className="flex flex-col gap-2">
                            <span className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase">
                              <span className="text-ice-blue">02 // Email Address *</span>
                              {validity.email && <Check className="w-3.5 h-3.5 text-neon-blue" />}
                            </span>
                            <div
                              className={`flex items-center gap-3 rounded-2xl border bg-void/75 px-4 transition-all duration-200 ${
                                errors.email
                                  ? 'border-rose-400/75 shadow-[0_0_20px_-8px_rgba(251,113,133,0.7)]'
                                  : validity.email
                                  ? 'border-neon-blue/50 focus-within:border-neon-blue focus-within:shadow-[0_0_28px_-8px_rgba(0,184,255,0.75)]'
                                  : 'border-rule hover:border-rule-strong focus-within:border-neon-blue focus-within:shadow-[0_0_28px_-8px_rgba(0,184,255,0.75)]'
                              }`}
                            >
                              <Mail className="w-4 h-4 text-neon-blue/80 shrink-0" />
                              <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => {
                                  setEmail(e.target.value);
                                  setErrors((prev) => ({ ...prev, email: '' }));
                                }}
                                placeholder="name@organization.com"
                                className="w-full bg-transparent py-3.5 text-sm sm:text-[15px] text-ice-white placeholder-muted-text/50 focus:outline-none"
                              />
                            </div>
                            {errors.email && (
                              <span className="font-mono text-[10px] text-rose-400">
                                {errors.email}
                              </span>
                            )}
                          </label>
                        </div>

                        {/* Subject */}
                        <label className="flex flex-col gap-2">
                          <span className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase">
                            <span className="text-ice-blue">03 // Subject *</span>
                            {validity.subject && <Check className="w-3.5 h-3.5 text-neon-blue" />}
                          </span>
                          <div
                            className={`flex items-center gap-3 rounded-2xl border bg-void/75 px-4 transition-all duration-200 ${
                              errors.subject
                                ? 'border-rose-400/75'
                                : validity.subject
                                ? 'border-neon-blue/50 focus-within:border-neon-blue focus-within:shadow-[0_0_28px_-8px_rgba(0,184,255,0.75)]'
                                : 'border-rule hover:border-rule-strong focus-within:border-neon-blue focus-within:shadow-[0_0_28px_-8px_rgba(0,184,255,0.75)]'
                            }`}
                          >
                            <Tag className="w-4 h-4 text-neon-blue/80 shrink-0" />
                            <input
                              type="text"
                              required
                              value={subject}
                              onChange={(e) => {
                                setSubject(e.target.value);
                                setErrors((prev) => ({ ...prev, subject: '' }));
                              }}
                              className="w-full bg-transparent py-3.5 text-sm sm:text-[15px] text-ice-white placeholder-muted-text/50 focus:outline-none"
                            />
                          </div>
                          {errors.subject && (
                            <span className="font-mono text-[10px] text-rose-400">
                              {errors.subject}
                            </span>
                          )}
                        </label>

                        {/* Message */}
                        <label className="flex flex-col gap-2">
                          <span className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase">
                            <span className="text-ice-blue">04 // Message *</span>
                            <span className="inline-flex items-center gap-2 text-muted-text tabular-nums">
                              {validity.message && <Check className="w-3.5 h-3.5 text-neon-blue" />}
                              {message.length} chars
                            </span>
                          </span>
                          <div
                            className={`flex items-start gap-3 rounded-2xl border bg-void/75 px-4 py-3.5 transition-all duration-200 ${
                              errors.message
                                ? 'border-rose-400/75 shadow-[0_0_20px_-8px_rgba(251,113,133,0.7)]'
                                : validity.message
                                ? 'border-neon-blue/50 focus-within:border-neon-blue focus-within:shadow-[0_0_28px_-8px_rgba(0,184,255,0.75)]'
                                : 'border-rule hover:border-rule-strong focus-within:border-neon-blue focus-within:shadow-[0_0_28px_-8px_rgba(0,184,255,0.75)]'
                            }`}
                          >
                            <MessageSquare className="w-4 h-4 text-neon-blue/80 shrink-0 mt-1" />
                            <textarea
                              rows={4}
                              required
                              value={message}
                              onChange={(e) => {
                                setMessage(e.target.value);
                                setErrors((prev) => ({ ...prev, message: '' }));
                              }}
                              placeholder="Share context about your inquiry, collaboration, or project question..."
                              className="w-full bg-transparent text-sm sm:text-[15px] text-ice-white placeholder-muted-text/50 focus:outline-none resize-y leading-relaxed"
                            />
                          </div>
                          {errors.message && (
                            <span className="font-mono text-[10px] text-rose-400">
                              {errors.message}
                            </span>
                          )}
                        </label>
                      </div>

                      {submitError && (
                        <div className="rounded-2xl border border-rose-500/45 bg-rose-500/10 px-4 py-3 flex items-center gap-2.5 text-xs text-rose-300">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      {/* Submit Footer */}
                      <div className="flex flex-wrap items-center justify-end gap-4 pt-5 border-t border-rule">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue text-void font-mono text-xs font-semibold tracking-[0.16em] uppercase shadow-[0_0_34px_rgba(0,184,255,0.5)] hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Transmitting...</span>
                            </>
                          ) : (
                            <>
                              <span>Transmit Inquiry</span>
                              <Send className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Monumental Watermark Footer */}
      <footer className="relative z-20 bg-void border-t border-rule px-5 sm:px-8 lg:px-12 pt-14 pb-24 md:pb-28 overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-rule">
          <div className="lg:col-span-5">
            <p className="text-sm text-muted-text max-w-sm leading-relaxed">
              VEST (Vinci&apos;s Estate) — Layer 1 blockchain infrastructure uniting
              physical real estate and verifiable digital ownership.
            </p>
          </div>
          <div className="lg:col-span-3 flex flex-wrap gap-x-6 gap-y-2">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(l.href);
                }}
                className="font-mono text-[11px] tracking-[0.14em] text-muted-text hover:text-neon-blue uppercase"
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="lg:col-span-4 flex flex-col lg:items-end gap-2 font-mono text-[11px]">
            <a
              href={CONTACT_INFO.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-ice-white hover:text-neon-blue transition-colors"
            >
              <span>X · {CONTACT_INFO.xHandle}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neon-blue" />
            </a>
            <a
              href={CONTACT_INFO.emailHref}
              className="text-muted-text hover:text-neon-blue transition-colors"
            >
              {CONTACT_INFO.email}
            </a>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="font-display font-bold uppercase text-[clamp(4rem,20vw,18rem)] leading-[0.84] tracking-[-0.04em] text-stroke-subtle select-none text-center pt-6"
        >
          VEST
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] text-muted-text uppercase">
          <span>© 2026 VEST // VINCI&apos;S ESTATE</span>
          <span>DIGITAL CADASTRE ON LAYER 1</span>
        </div>
      </footer>
    </>
  );
};
