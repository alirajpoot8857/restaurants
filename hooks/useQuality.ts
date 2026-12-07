'use client';

import { useSyncExternalStore } from 'react';
import {
  QualityLevel,
  getQualityLevel,
  subscribeQuality,
} from '@/lib/perf/qualityGovernor';

export function useQuality(): QualityLevel {
  return useSyncExternalStore(
    subscribeQuality,
    getQualityLevel,
    () => 'L2' as QualityLevel
  );
}
