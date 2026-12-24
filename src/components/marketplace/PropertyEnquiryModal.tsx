import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Tag,
  User,
  X,
} from 'lucide-react';
import { PropertyEnquiryResult, PropertyRecord } from '../../types/property';
import {
  EnquirySubmissionError,
  submitPropertyEnquiry,
  validateEnquiryInput,
} from '../../services/enquiryService';
import { CONTACT_INFO } from '../../data/vestData';

interface PropertyEnquiryModalProps {
  property: PropertyRecord | null;
  onClose: () => void;
}

const QUICK_TOPICS = [
  'Availability & Details',
  'Ownership & Legal',
  'Partnership Inquiry',
  'Team Briefing',
];

export const PropertyEnquiryModal: React.FC<PropertyEnquiryModalProps> = ({
  property,
  onClose,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(QUICK_TOPICS[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<PropertyEnquiryResult | null>(null);
  const formStartedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!property) return;
    setTopic(QUICK_TOPICS[0]);
    setSubject(`${QUICK_TOPICS[0]} — ${property.name}`);
    setMessage('');
    setErrors({});
    setSubmitError(null);
    setResult(null);
    setHoneypot('');
    formStartedAtRef.current = Date.now();
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [property, onClose]);

  const selectTopic = (nextTopic: string) => {
    setTopic(nextTopic);
    if (property) {
      setSubject(`${nextTopic} — ${property.name}`);
    }
    setErrors((prev) => ({ ...prev, subject: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;

    const validation = validateEnquiryInput({ fullName, email, phone, subject, message });
    setErrors(validation);
    setSubmitError(null);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const enquiryType = topic.toLowerCase().includes('investment')
        ? 'investment'
        : property.category === 'Development Projects'
        ? 'listing'
        : 'property';

      const res = await submitPropertyEnquiry({
        enquiryType,
        propertyId: property.id,
        propertySlug: property.slug,
        propertyName: property.name,
        propertyReference: property.referenceCode,
        propertyCategory: property.category,
        topic,
        extraFields: {
          Availability: property.availability,
          Location: property.location.displayLocation,
        },
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        subject: subject.trim(),
        message: message.trim(),
        honeypot,
        startedAt: formStartedAtRef.current,
        sourceUrl: window.location.href,
        submittedAt: new Date().toISOString(),
      });
      setResult(res);
      // Reset fields strictly after confirmed backend delivery
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
      formStartedAtRef.current = Date.now();
    } catch (err) {
      if (err instanceof EnquirySubmissionError && err.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while sending your enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cover = property?.images[0];

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {property && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[90] bg-void/88 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 22 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 14 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-5xl rounded-[30px] p-[1px] bg-[linear-gradient(135deg,rgba(244,247,255,0.55)_0%,rgba(0,184,255,0.42)_38%,rgba(10,108,255,0.32)_100%)] shadow-[0_48px_130px_-24px_rgba(0,0,0,0.96),0_0_80px_-30px_rgba(10,108,255,0.5)] my-auto"
          >
            <div className="rounded-[29px] overflow-hidden bg-[linear-gradient(155deg,#071A3F_0%,#030916_58%,#02050B_100%)] grid grid-cols-1 lg:grid-cols-12">
              {/* LEFT: Luxury Property Context Dossier Rail */}
              <div className="lg:col-span-5 relative p-6 sm:p-8 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-rule overflow-hidden bg-void/65">
                {cover && (
                  <>
                    <img
                      src={cover.url}
                      alt={cover.alt}
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35 saturate-[0.9] brightness-[0.65]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(2,5,12,0.82)_0%,rgba(4,12,30,0.68)_42%,rgba(2,5,12,0.96)_100%)]"
                    />
                  </>
                )}
                <div className="cadastre-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />

                <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.18em] uppercase">
                  <span className="inline-flex items-center gap-2 text-neon-blue">
                    Direct Property Channel
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-void/80 border border-rule text-ice-blue tabular-nums">
                    {property.referenceCode}
                  </span>
                </div>

                {/* Selected Property Visual Card */}
                <div className="relative z-10 rounded-2xl border border-ice-white/15 bg-void/75 backdrop-blur-xl p-4 sm:p-5 flex flex-col gap-3 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
                  {cover && (
                    <div className="h-32 sm:h-36 rounded-xl overflow-hidden border border-rule">
                      <img
                        src={cover.url}
                        alt={cover.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] text-neon-blue uppercase">
                      {property.category}
                    </span>
                    <h3 className="font-display font-bold text-xl text-ice-white leading-tight">
                      {property.name}
                    </h3>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-ice-blue/80 uppercase">
                      <MapPin className="w-3.5 h-3.5 text-neon-blue shrink-0" />
                      <span className="truncate">{property.location.displayLocation}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-rule flex items-center justify-between font-mono text-[9px] tracking-[0.12em] uppercase">
                    <span className="text-muted-text">Status</span>
                    <span className="text-ice-white">{property.availability}</span>
                  </div>
                </div>

                {/* Reassurance Strip + Direct Email */}
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex items-start gap-2.5 text-xs text-ice-blue/80 leading-relaxed">
                    <ShieldCheck className="w-4 h-4 text-neon-blue shrink-0 mt-0.5" />
                    <span>
                      No sign-in or wallet connection required. Property details and reference
                      ID attach automatically to your enquiry.
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-rule font-mono text-[10px]">
                    <a
                      href={CONTACT_INFO.emailHref}
                      className="text-ice-white/85 hover:text-neon-blue transition-colors truncate"
                    >
                      {CONTACT_INFO.email}
                    </a>
                    <a
                      href={CONTACT_INFO.xUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-neon-blue hover:text-ice-white transition-colors"
                    >
                      {CONTACT_INFO.xHandle}
                    </a>
                  </div>
                </div>
              </div>

              {/* RIGHT: High-Craft Dark Glass Enquiry Form */}
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 relative">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close enquiry modal"
                  className="absolute top-5 right-5 w-10 h-10 rounded-full border border-rule bg-void/80 hover:border-neon-blue hover:bg-electric-blue/25 flex items-center justify-center text-ice-white transition-colors cursor-pointer z-20"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="pr-12 mb-6">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-neon-blue uppercase">
                    {result ? 'Transmission Confirmed' : 'Enquiry Dispatch'}
                  </span>
                  <h2
                    id="enquiry-modal-title"
                    className="font-display font-bold text-2xl sm:text-3xl text-ice-white mt-1 tracking-[-0.02em]"
                  >
                    {result ? 'Your Enquiry Has Been Received' : 'Interested in This Property?'}
                  </h2>
                  {!result && (
                    <p className="text-xs sm:text-sm text-muted-text mt-1.5 leading-relaxed">
                      Tell us a little about what you&apos;re looking for. Our team will get
                      in touch to provide further information about this property and its
                      available opportunities.
                    </p>
                  )}
                </div>

                {result ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-start gap-5 py-4"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-electric-blue/35 to-neon-blue/20 border border-neon-blue flex items-center justify-center text-neon-blue shadow-[0_0_32px_rgba(0,184,255,0.35)]">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm sm:text-base text-ice-white/90 leading-relaxed">
                        {result.message}
                      </p>
                      <p className="text-xs text-ice-blue/80 leading-relaxed">
                        {result.confirmationSent
                          ? 'A confirmation email referencing this property has been sent to your inbox.'
                          : 'Our team received your enquiry. We could not send an automated confirmation copy to your email address.'}
                      </p>
                    </div>

                    <div className="w-full rounded-2xl border border-rule-strong bg-void/75 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-[11px]">
                      <div>
                        <span className="block text-muted-text uppercase text-[9px] tracking-[0.14em]">
                          Reference Receipt
                        </span>
                        <span className="text-neon-blue tabular-nums mt-0.5 block">
                          {result.referenceId}
                        </span>
                      </div>
                      <div>
                        <span className="block text-muted-text uppercase text-[9px] tracking-[0.14em]">
                          Attached Property
                        </span>
                        <span className="text-ice-white mt-0.5 block truncate">
                          {property.name}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-2 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase shadow-[0_0_26px_rgba(0,184,255,0.45)] hover:brightness-110 transition-all cursor-pointer"
                    >
                      Return to Property
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                    {/* Quick Topic Chips */}
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[9.5px] tracking-[0.16em] text-muted-text uppercase">
                        Select Enquiry Topic
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {QUICK_TOPICS.map((item) => {
                          const active = topic === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => selectTopic(item)}
                              className={`px-3 py-1.5 rounded-full font-mono text-[10px] tracking-[0.08em] uppercase border transition-all cursor-pointer ${
                                active
                                  ? 'border-neon-blue bg-electric-blue/25 text-ice-white shadow-[0_0_16px_-4px_rgba(0,184,255,0.65)]'
                                  : 'border-rule bg-void/70 text-muted-text hover:border-rule-strong hover:text-ice-white'
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Honeypot */}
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

                    {/* Name & Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-mono text-[9.5px] tracking-[0.16em] text-ice-blue uppercase">
                          Full Name *
                        </span>
                        <div
                          className={`flex items-center gap-3 rounded-2xl border bg-obsidian/90 px-4 transition-all ${
                            errors.fullName
                              ? 'border-rose-400/70 shadow-[0_0_18px_-8px_rgba(251,113,133,0.7)]'
                              : 'border-rule focus-within:border-neon-blue focus-within:shadow-[0_0_24px_-8px_rgba(0,184,255,0.7)]'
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
                            placeholder="Alex Mercer"
                            className="w-full bg-transparent py-3 text-sm text-ice-white placeholder-muted-text/55 focus:outline-none"
                          />
                        </div>
                        {errors.fullName && (
                          <span className="font-mono text-[10px] text-rose-400">
                            {errors.fullName}
                          </span>
                        )}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="font-mono text-[9.5px] tracking-[0.16em] text-ice-blue uppercase">
                          Email Address *
                        </span>
                        <div
                          className={`flex items-center gap-3 rounded-2xl border bg-obsidian/90 px-4 transition-all ${
                            errors.email
                              ? 'border-rose-400/70 shadow-[0_0_18px_-8px_rgba(251,113,133,0.7)]'
                              : 'border-rule focus-within:border-neon-blue focus-within:shadow-[0_0_24px_-8px_rgba(0,184,255,0.7)]'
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
                            className="w-full bg-transparent py-3 text-sm text-ice-white placeholder-muted-text/55 focus:outline-none"
                          />
                        </div>
                        {errors.email && (
                          <span className="font-mono text-[10px] text-rose-400">
                            {errors.email}
                          </span>
                        )}
                      </label>
                    </div>

                    {/* Phone & Subject */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-mono text-[9.5px] tracking-[0.16em] text-ice-blue uppercase">
                          Phone (Optional)
                        </span>
                        <div
                          className={`flex items-center gap-3 rounded-2xl border bg-obsidian/90 px-4 transition-all ${
                            errors.phone
                              ? 'border-rose-400/70'
                              : 'border-rule focus-within:border-neon-blue focus-within:shadow-[0_0_24px_-8px_rgba(0,184,255,0.7)]'
                          }`}
                        >
                          <Phone className="w-4 h-4 text-neon-blue/80 shrink-0" />
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              setErrors((prev) => ({ ...prev, phone: '' }));
                            }}
                            placeholder="+1 000 000 0000"
                            className="w-full bg-transparent py-3 text-sm text-ice-white placeholder-muted-text/55 focus:outline-none"
                          />
                        </div>
                        {errors.phone && (
                          <span className="font-mono text-[10px] text-rose-400">
                            {errors.phone}
                          </span>
                        )}
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="font-mono text-[9.5px] tracking-[0.16em] text-ice-blue uppercase">
                          Subject *
                        </span>
                        <div
                          className={`flex items-center gap-3 rounded-2xl border bg-obsidian/90 px-4 transition-all ${
                            errors.subject
                              ? 'border-rose-400/70'
                              : 'border-rule focus-within:border-neon-blue focus-within:shadow-[0_0_24px_-8px_rgba(0,184,255,0.7)]'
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
                            className="w-full bg-transparent py-3 text-sm text-ice-white placeholder-muted-text/55 focus:outline-none"
                          />
                        </div>
                        {errors.subject && (
                          <span className="font-mono text-[10px] text-rose-400">
                            {errors.subject}
                          </span>
                        )}
                      </label>
                    </div>

                    {/* Message */}
                    <label className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] uppercase">
                        <span className="text-ice-blue">Message *</span>
                        <span className="text-muted-text tabular-nums">{message.length} chars</span>
                      </div>
                      <div
                        className={`flex items-start gap-3 rounded-2xl border bg-obsidian/90 px-4 py-3 transition-all ${
                          errors.message
                            ? 'border-rose-400/70 shadow-[0_0_18px_-8px_rgba(251,113,133,0.7)]'
                            : 'border-rule focus-within:border-neon-blue focus-within:shadow-[0_0_24px_-8px_rgba(0,184,255,0.7)]'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4 text-neon-blue/80 shrink-0 mt-0.5" />
                        <textarea
                          rows={3}
                          required
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            setErrors((prev) => ({ ...prev, message: '' }));
                          }}
                          placeholder="Outline your question about availability, documentation, or partnership details..."
                          className="w-full bg-transparent text-sm text-ice-white placeholder-muted-text/55 focus:outline-none resize-none leading-relaxed"
                        />
                      </div>
                      {errors.message && (
                        <span className="font-mono text-[10px] text-rose-400">
                          {errors.message}
                        </span>
                      )}
                    </label>

                    {submitError && (
                      <div className="rounded-2xl border border-rose-500/45 bg-rose-500/10 px-4 py-3 flex items-center gap-2.5 text-xs text-rose-300">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex flex-wrap items-center justify-end gap-4 pt-3 border-t border-rule">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-electric-blue to-neon-blue px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-void uppercase shadow-[0_0_30px_rgba(0,184,255,0.48)] hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <span>Send Enquiry</span>
                            <Send className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
