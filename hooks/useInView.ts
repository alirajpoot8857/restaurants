'use client';

import { useEffect, useRef, useState } from 'react';

type ObserverCallback = (isIntersecting: boolean) => void;

interface SharedObserverBucket {
  observer: IntersectionObserver;
  callbacks: Map<Element, ObserverCallback>;
}

const observerBuckets = new Map<string, SharedObserverBucket>();

function getSharedBucket(rootMargin: string): SharedObserverBucket {
  const existing = observerBuckets.get(rootMargin);
  if (existing) return existing;

  const callbacks = new Map<Element, ObserverCallback>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const cb = callbacks.get(entry.target);
        if (cb) cb(entry.isIntersecting);
      }
    },
    { rootMargin, threshold: 0.01 }
  );

  const bucket = { observer, callbacks };
  observerBuckets.set(rootMargin, bucket);
  return bucket;
}

export interface UseInViewOptions {
  rootMargin?: string;
  once?: boolean;
}

/**
 * Shared single-IntersectionObserver hook per rootMargin across the entire app.
 */
export function useInView<T extends Element = HTMLDivElement>(
  options: UseInViewOptions = {}
): [React.RefObject<T>, boolean] {
  const { rootMargin = '200px', once = false } = options;
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const bucket = getSharedBucket(rootMargin);

    bucket.callbacks.set(el, (visible) => {
      if (visible) {
        setInView(true);
        if (once) {
          bucket.observer.unobserve(el);
          bucket.callbacks.delete(el);
        }
      } else if (!once) {
        setInView(false);
      }
    });

    bucket.observer.observe(el);

    return () => {
      bucket.observer.unobserve(el);
      bucket.callbacks.delete(el);
    };
  }, [rootMargin, once]);

  return [ref, inView];
}
