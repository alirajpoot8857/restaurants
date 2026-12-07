'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  Armchair,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  Users,
} from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { downloadReservationIcs } from '@/lib/ics';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SplitText } from '@/components/ui/SplitText';
import { MOTION_EASINGS } from '@/lib/motion';
import { useHydrated } from '@/hooks/useHydrated';

function parseHHMM(hhmm: string): number {
  const [h, mVal] = hhmm.split(':').map((v) => Number.parseInt(v, 10));
  return (h || 0) * 60 + (mVal || 0);
}

function getTodayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${mo}-${d}`;
}

export const Reservation = React.memo(function Reservation() {
  const tier = useMotionTierContext();
  const hydrated = useHydrated();
  const { reservation, hours, name: restaurantName, location, contact } = RESTAURANT_CONFIG;

  const [step, setStep] = useState(1);
  const [todayIso, setTodayIso] = useState('2026-01-01');
  const [date, setDate] = useState('');
  const [time, setTime] = useState(reservation.timeSlots[3] ?? reservation.timeSlots[0] ?? '19:30');
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [burst, setBurst] = useState(false);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const today = getTodayIsoLocal();
    setTodayIso(today);
    setDate((prev) => prev || today);
  }, [hydrated]);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const selectedDaySchedule = useMemo(() => {
    if (!date) return null;
    const [y, mo, d] = date.split('-').map((v) => Number.parseInt(v, 10));
    if (!y || !mo || !d) return null;
    const dayIdx = new Date(y, mo - 1, d).getDay();
    return hours.find((h) => h.dayIndex === dayIdx) ?? null;
  }, [date, hours]);

  const validSlots = useMemo(() => {
    if (!selectedDaySchedule || selectedDaySchedule.closed) return [];
    const openMin = parseHHMM(selectedDaySchedule.open);
    const closeMin = parseHHMM(selectedDaySchedule.close);
    return reservation.timeSlots.filter((slot) => {
      const slotMin = parseHHMM(slot);
      return slotMin >= openMin && slotMin <= closeMin - 30;
    });
  }, [selectedDaySchedule, reservation.timeSlots]);

  if (!RESTAURANT_CONFIG.features.reservation) return null;

  const validateStep = (targetStep: number): string | null => {
    if (targetStep >= 1) {
      if (!date) return 'Please select a reservation date.';
      if (date < todayIso) return 'Reservation date cannot be in the past.';
      if (selectedDaySchedule?.closed) return `We are closed on ${selectedDaySchedule.day}.`;
    }
    if (targetStep >= 2) {
      if (!time) return 'Please select a seating time.';
      if (!validSlots.includes(time)) {
        return 'Selected time is outside our opening hours for that day.';
      }
    }
    if (targetStep >= 3) {
      if (guests < reservation.minGuests || guests > reservation.maxGuests) {
        return `Party size must be between ${reservation.minGuests} and ${reservation.maxGuests}.`;
      }
    }
    if (targetStep >= 4) {
      if (guestName.trim().length < 2) return 'Please enter your full name.';
      const digits = phone.replace(/[^\d]/g, '');
      if (digits.length < 7) return 'Please enter a valid phone number (at least 7 digits).';
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateStep(4);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSubmitting(true);

    if (submitTimerRef.current !== null) window.clearTimeout(submitTimerRef.current);
    submitTimerRef.current = window.setTimeout(() => {
      setSubmitting(false);
      setConfirmed(true);
      requestAnimationFrame(() => setBurst(true));
    }, 600);
  };

  const handleReset = () => {
    setConfirmed(false);
    setBurst(false);
    setStep(1);
    setError(null);
  };

  const whatsappUrl = `https://wa.me/${contact.whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    `Ciao ${restaurantName}! Table request:\n• Name: ${guestName}\n• Date: ${date}\n• Time: ${time}\n• Guests: ${guests}\n• Phone: ${phone}${
      notes ? `\n• Notes: ${notes}` : ''
    }`
  )}`;

  const stepsMeta = [
    { num: 1, label: 'Date', icon: <Calendar className="h-3.5 w-3.5" /> },
    { num: 2, label: 'Time', icon: <Clock className="h-3.5 w-3.5" /> },
    { num: 3, label: 'Guests', icon: <Users className="h-3.5 w-3.5" /> },
    { num: 4, label: 'Details', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  ];

  return (
    <section id="reserve" className="perf-section relative py-20 sm:py-28 bg-surface text-ink overflow-hidden">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
            {reservation.eyebrow}
          </span>
          <SplitText
            as="h2"
            text={reservation.title}
            mode="words"
            blurFlip
            className="mt-2 font-display text-4xl sm:text-5xl font-bold"
          />
          <p className="mt-3 text-base text-ink-muted">{reservation.subtitle}</p>
        </div>

        <div className="relative mt-10 rounded-card border border-borderc bg-bg p-6 sm:p-10 shadow-editorial [perspective:1200px]">
          <ConfettiBurst active={burst} onComplete={() => setBurst(false)} />

          {!confirmed ? (
            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  {stepsMeta.map((s) => {
                    const active = step >= s.num;
                    return (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => {
                          if (s.num < step) {
                            setError(null);
                            setStep(s.num);
                          }
                        }}
                        className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                          active ? 'text-primary' : 'text-ink-muted'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                            active
                              ? 'bg-primary text-white border-primary'
                              : 'bg-surface border-borderc text-ink-muted'
                          }`}
                        >
                          {s.icon}
                        </span>
                        <span className="hidden sm:inline">{s.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                  <m.div
                    className="h-full bg-primary origin-left"
                    animate={{ scaleX: step / 4 }}
                    transition={{ duration: 0.35, ease: MOTION_EASINGS.editorial }}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <m.div
                    key="step-1"
                    initial={tier === 'reduced' ? false : { opacity: 0, rotateY: 12 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={tier === 'reduced' ? { opacity: 0 } : { opacity: 0, rotateY: -12 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-4"
                  >
                    <label htmlFor="res-date" className="block font-display text-xl font-bold">
                      1. Pick your date
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      min={todayIso}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setError(null);
                      }}
                      className="w-full rounded-button border border-borderc bg-surface px-4 py-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                    {selectedDaySchedule && (
                      <p className="text-xs text-ink-muted">
                        {selectedDaySchedule.closed
                          ? `${selectedDaySchedule.day}: Closed`
                          : `${selectedDaySchedule.day} service: ${selectedDaySchedule.open} – ${selectedDaySchedule.close}`}
                      </p>
                    )}
                  </m.div>
                )}

                {step === 2 && (
                  <m.div
                    key="step-2"
                    initial={tier === 'reduced' ? false : { opacity: 0, rotateY: 12 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={tier === 'reduced' ? { opacity: 0 } : { opacity: 0, rotateY: -12 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-4"
                  >
                    <p className="font-display text-xl font-bold">2. Choose a seating time</p>
                    {validSlots.length === 0 ? (
                      <p className="text-sm text-primary font-medium">
                        No open seating slots for that date. Please pick another day.
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                        {validSlots.map((slot, sIdx) => {
                          const active = time === slot;
                          return (
                            <m.button
                              key={slot}
                              type="button"
                              initial={tier === 'reduced' ? false : { opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: sIdx * 0.03 }}
                              onClick={() => {
                                setTime(slot);
                                setError(null);
                              }}
                              className={`rounded-button border py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                                active
                                  ? 'bg-primary text-white border-primary shadow-sm scale-[1.03]'
                                  : 'bg-surface border-borderc text-ink hover:border-primary/60'
                              }`}
                            >
                              {slot}
                            </m.button>
                          );
                        })}
                      </div>
                    )}
                  </m.div>
                )}

                {step === 3 && (
                  <m.div
                    key="step-3"
                    initial={tier === 'reduced' ? false : { opacity: 0, rotateY: 12 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={tier === 'reduced' ? { opacity: 0 } : { opacity: 0, rotateY: -12 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-5"
                  >
                    <p className="font-display text-xl font-bold">3. How many seats?</p>
                    <div className="flex items-center justify-center gap-6 py-2">
                      <button
                        type="button"
                        aria-label="Decrease guests"
                        onClick={() =>
                          setGuests((g) => Math.max(reservation.minGuests, g - 1))
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-full border border-borderc bg-surface hover:bg-primary hover:text-white transition-colors"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-display text-5xl font-bold tabular-nums w-20 text-center text-primary">
                        {guests}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase guests"
                        onClick={() =>
                          setGuests((g) => Math.min(reservation.maxGuests, g + 1))
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-full border border-borderc bg-surface hover:bg-primary hover:text-white transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div
                      aria-hidden="true"
                      className="flex flex-wrap items-center justify-center gap-1.5 min-h-[28px]"
                    >
                      {Array.from({ length: guests }).map((_, i) => (
                        <m.span
                          key={i}
                          initial={tier === 'reduced' ? false : { scale: 0, y: 6 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                          className="text-primary"
                        >
                          <Armchair className="h-4 w-4" />
                        </m.span>
                      ))}
                    </div>

                    <div className="flex flex-wrap justify-center gap-2">
                      {[2, 4, 6, 8, 12].map((presetNum) => (
                        <button
                          key={presetNum}
                          type="button"
                          onClick={() => setGuests(presetNum)}
                          className={`rounded-pill px-4 py-1.5 text-xs font-semibold border ${
                            guests === presetNum
                              ? 'bg-primary text-white border-primary'
                              : 'bg-surface border-borderc text-ink-muted'
                          }`}
                        >
                          {presetNum} guests
                        </button>
                      ))}
                    </div>
                  </m.div>
                )}

                {step === 4 && (
                  <m.div
                    key="step-4"
                    initial={tier === 'reduced' ? false : { opacity: 0, rotateY: 12 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={tier === 'reduced' ? { opacity: 0 } : { opacity: 0, rotateY: -12 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-4"
                  >
                    <p className="font-display text-xl font-bold">4. Your details</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="res-name"
                          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5"
                        >
                          Full Name *
                        </label>
                        <input
                          id="res-name"
                          type="text"
                          required
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          onBlur={() => error && setError(validateStep(4))}
                          placeholder="Elena Vance"
                          className="w-full rounded-button border border-borderc bg-surface px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="res-phone"
                          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5"
                        >
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="res-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          onBlur={() => error && setError(validateStep(4))}
                          placeholder="+41 79 555 01 22"
                          className="w-full rounded-button border border-borderc bg-surface px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="res-notes"
                        className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5"
                      >
                        Special Requests
                      </label>
                      <textarea
                        id="res-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={reservation.notesPlaceholder}
                        className="w-full rounded-xl border border-borderc bg-surface px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                    </div>
                  </m.div>
                )}
              </AnimatePresence>

              <div aria-live="polite" className="mt-4 min-h-[20px]">
                {error && <p className="text-sm font-medium text-primary">{error}</p>}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-borderc pt-5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep((s) => s - 1);
                    }}
                    className="rounded-button border border-borderc px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface"
                  >
                    Back
                  </button>
                ) : (
                  <span className="text-xs text-ink-muted">
                    {date} · {time} · {guests} guests
                  </span>
                )}

                {step < 4 ? (
                  <MagneticButton
                    onClick={handleNext}
                    className="rounded-button bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:brightness-110"
                  >
                    Continue
                  </MagneticButton>
                ) : (
                  <MagneticButton
                    type="submit"
                    disabled={submitting}
                    className="rounded-button bg-primary px-7 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
                  >
                    {submitting ? 'Saving Seat...' : 'Confirm Table'}
                  </MagneticButton>
                )}
              </div>
            </form>
          ) : (
            <m.div
              initial={tier === 'reduced' ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-5 py-4"
            >
              <svg viewBox="0 0 64 64" className="mx-auto h-16 w-16 text-secondary" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
                <m.path
                  d="M20 33 L28 41 L44 23"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="48"
                  initial={tier === 'reduced' ? { strokeDashoffset: 0 } : { strokeDashoffset: 48 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.6, ease: MOTION_EASINGS.editorial }}
                />
              </svg>

              <h3 className="font-display text-3xl font-bold text-primary">
                {reservation.successTitle}
              </h3>
              <p className="text-sm sm:text-base text-ink-muted max-w-md mx-auto">
                {reservation.successSubtitle}
              </p>

              <m.div
                initial={tier === 'reduced' ? false : { y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.45, ease: MOTION_EASINGS.editorial }}
                className="relative mx-auto max-w-md rounded-xl border-2 border-dashed border-borderc bg-surface p-5 text-sm shadow-sm overflow-hidden"
              >
                <m.span
                  initial={tier === 'reduced' ? false : { scale: 2.2, opacity: 0, rotate: -18 }}
                  animate={{ scale: 1, opacity: 0.9, rotate: -10 }}
                  transition={{ delay: 0.45, type: 'spring', stiffness: 320, damping: 18 }}
                  className="absolute top-3 right-3 rounded-sm border-2 border-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-secondary"
                >
                  CONFIRMED
                </m.span>
                <p className="font-display text-lg font-bold text-ink">{restaurantName}</p>
                <p className="font-semibold text-primary mt-1">
                  {guestName} · {guests} {guests === 1 ? 'Guest' : 'Guests'}
                </p>
                <p className="text-ink-muted mt-1">
                  {date} at {time} · {location.address}
                </p>
              </m.div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <MagneticButton
                  onClick={() =>
                    downloadReservationIcs({
                      restaurantName,
                      address: `${location.address}, ${location.city}`,
                      date,
                      time,
                      guests,
                      guestName,
                      notes,
                    })
                  }
                  className="rounded-button bg-primary px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  <CalendarPlus className="h-4 w-4" />
                  <span>Add to Calendar (.ics)</span>
                </MagneticButton>

                <MagneticButton
                  href={whatsappUrl}
                  className="rounded-button bg-secondary px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send via WhatsApp</span>
                </MagneticButton>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="text-xs underline text-ink-muted hover:text-ink pt-2"
              >
                Make another reservation
              </button>
            </m.div>
          )}
        </div>
      </div>
    </section>
  );
});
