'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { AnimationTier, useAnimationTier } from '@/hooks/useAnimationTier';

interface AnimationContextValue {
  tier: AnimationTier;
}

const AnimationContext = createContext<AnimationContextValue>({
  tier: 'lite',
});

export function MotionConfigProvider({ children }: { children: React.ReactNode }) {
  const tier = useAnimationTier();
  const value = useMemo(() => ({ tier }), [tier]);

  return (
    <AnimationContext.Provider value={value}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion={tier === 'reduced' ? 'always' : 'never'}>
          {children}
        </MotionConfig>
      </LazyMotion>
    </AnimationContext.Provider>
  );
}

export function useMotionTierContext(): AnimationTier {
  return useContext(AnimationContext).tier;
}
