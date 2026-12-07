'use client';

import { useEffect, useState } from 'react';
import { OpeningDay, RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useHydrated } from './useHydrated';

export type OpenState = 'open' | 'closes-soon' | 'closed';

export interface OpenStatusResult {
  mounted: boolean;
  state: OpenState;
  todayIndex: number;
  todayLabel: string;
  headline: string;
  detail: string;
  countdown: {
    hours: string;
    minutes: string;
    seconds: string;
  };
}

function parseMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number.parseInt(hStr ?? '0', 10);
  const m = Number.parseInt(mStr ?? '0', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function formatCountdown(totalSeconds: number): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return {
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
  };
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getZonedClock(timezone: string): {
  dayIndex: number;
  minutesNow: number;
  secondsIntoMinute: number;
} {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const weekdayPart = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    const hourVal = Number.parseInt(parts.find((p) => p.type === 'hour')?.value ?? '12', 10);
    const minVal = Number.parseInt(parts.find((p) => p.type === 'minute')?.value ?? '0', 10);
    const secVal = Number.parseInt(parts.find((p) => p.type === 'second')?.value ?? '0', 10);

    const safeHour = hourVal === 24 ? 0 : hourVal;
    const dayIndex = WEEKDAY_MAP[weekdayPart] ?? now.getDay();

    return {
      dayIndex,
      minutesNow: safeHour * 60 + minVal,
      secondsIntoMinute: secVal,
    };
  } catch {
    return {
      dayIndex: now.getDay(),
      minutesNow: now.getHours() * 60 + now.getMinutes(),
      secondsIntoMinute: now.getSeconds(),
    };
  }
}

function findNextOpening(
  hours: OpeningDay[],
  currentDayIndex: number,
  minutesNow: number
): { dayOffset: number; entry: OpeningDay } | null {
  for (let offset = 0; offset < 7; offset += 1) {
    const checkDay = (currentDayIndex + offset) % 7;
    const entry = hours.find((h) => h.dayIndex === checkDay);
    if (!entry || entry.closed) continue;

    const openMin = parseMinutes(entry.open);
    if (offset === 0 && minutesNow < openMin) {
      return { dayOffset: 0, entry };
    }
    if (offset > 0) {
      return { dayOffset: offset, entry };
    }
  }
  return null;
}

function computeStatus(): Omit<OpenStatusResult, 'mounted'> {
  const { hours, location, uiLabels } = RESTAURANT_CONFIG;
  const { dayIndex, minutesNow, secondsIntoMinute } = getZonedClock(location.timezone);
  const todayEntry = hours.find((h) => h.dayIndex === dayIndex);

  if (todayEntry && !todayEntry.closed) {
    const openMin = parseMinutes(todayEntry.open);
    const closeMin = parseMinutes(todayEntry.close);

    if (minutesNow >= openMin && minutesNow < closeMin) {
      const remainingSeconds = (closeMin - minutesNow) * 60 - secondsIntoMinute;
      const isClosingSoon = remainingSeconds <= 45 * 60;
      return {
        state: isClosingSoon ? 'closes-soon' : 'open',
        todayIndex: dayIndex,
        todayLabel: todayEntry.day,
        headline: isClosingSoon ? uiLabels.closesSoon : uiLabels.openNow,
        detail: `Closes at ${todayEntry.close}`,
        countdown: formatCountdown(remainingSeconds),
      };
    }
  }

  const next = findNextOpening(hours, dayIndex, minutesNow);
  if (!next) {
    return {
      state: 'closed',
      todayIndex: dayIndex,
      todayLabel: todayEntry?.day ?? '',
      headline: uiLabels.closedNow,
      detail: 'Check seasonal hours',
      countdown: { hours: '00', minutes: '00', seconds: '00' },
    };
  }

  const nextOpenMin = parseMinutes(next.entry.open);
  const totalWaitSeconds =
    next.dayOffset === 0
      ? (nextOpenMin - minutesNow) * 60 - secondsIntoMinute
      : (next.dayOffset * 24 * 60 - minutesNow + nextOpenMin) * 60 - secondsIntoMinute;

  const dayWord =
    next.dayOffset === 0 ? 'today' : next.dayOffset === 1 ? 'tomorrow' : next.entry.shortDay;

  return {
    state: 'closed',
    todayIndex: dayIndex,
    todayLabel: todayEntry?.day ?? '',
    headline: uiLabels.closedNow,
    detail: `${uiLabels.opensAt} ${next.entry.open} ${dayWord}`,
    countdown: formatCountdown(totalWaitSeconds),
  };
}

export function useOpenStatus(): OpenStatusResult {
  const mounted = useHydrated();
  const [status, setStatus] = useState<Omit<OpenStatusResult, 'mounted'>>({
    state: 'open',
    todayIndex: 1,
    todayLabel: 'Today',
    headline: RESTAURANT_CONFIG.uiLabels.openNow,
    detail: 'Checking local time...',
    countdown: { hours: '--', minutes: '--', seconds: '--' },
  });

  useEffect(() => {
    if (!mounted) return;
    setStatus(computeStatus());
    const id = window.setInterval(() => {
      setStatus(computeStatus());
    }, 1000);
    return () => window.clearInterval(id);
  }, [mounted]);

  return {
    mounted,
    ...status,
  };
}
