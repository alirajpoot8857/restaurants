'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Flame, Leaf, Search, ShieldCheck, WheatOff, X } from 'lucide-react';
import { DietaryTag, MenuItem, RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { ensureGsapRegistered } from '@/lib/gsap';
import { MOTION_EASINGS } from '@/lib/motion';
import { SafeImage } from '@/components/ui/SafeImage';
import { SplitText } from '@/components/ui/SplitText';
import { OdometerNumber } from '@/components/ui/OdometerNumber';
import { WaveText } from '@/components/ui/WaveText';
import { EmptyPlateDoodle } from '@/components/doodles/DoodleLibrary';
import { subscribePointer } from '@/lib/perf/runtimeStore';

const TAG_META: Record<
  DietaryTag,
  { label: string; icon: React.ReactNode; className: string }
> = {
  veg: {
    label: 'Veg',
    icon: <Leaf className="h-3 w-3" />,
    className: 'bg-secondary/15 text-secondary',
  },
  spicy: {
    label: 'Spicy',
    icon: <Flame className="h-3 w-3" />,
    className: 'bg-primary/15 text-primary',
  },
  halal: {
    label: 'Halal',
    icon: <ShieldCheck className="h-3 w-3" />,
    className: 'bg-secondary/15 text-secondary',
  },
  gf: {
    label: 'GF',
    icon: <WheatOff className="h-3 w-3" />,
    className: 'bg-accent/25 text-ink',
  },
};

const MenuRowCard = React.memo(function MenuRowCard({
  item,
  idx,
  currencySymbol,
  animateEntrance,
  onHover,
}: {
  item: MenuItem;
  idx: number;
  currencySymbol: string;
  animateEntrance: boolean;
  onHover: (item: MenuItem | null) => void;
}) {
  return (
    <m.article
      layout={animateEntrance}
      initial={
        animateEntrance
          ? { opacity: 0, x: idx % 2 === 0 ? -24 : 24 }
          : false
      }
      animate={{ opacity: 1, x: 0 }}
      transition={{
        delay: animateEntrance ? Math.min(idx * 0.04, 0.28) : 0,
        duration: 0.32,
        ease: MOTION_EASINGS.editorial,
      }}
      onMouseEnter={() => onHover(item)}
      onMouseLeave={() => onHover(null)}
      className="perf-card group relative rounded-xl p-3 -m-3 transition-transform duration-200 hover:translate-x-1.5 hover:bg-surface/80"
    >
      <div className="flex items-baseline gap-2">
        <h3 className="font-display text-lg sm:text-xl font-bold text-ink group-hover:text-primary transition-colors">
          <WaveText text={item.name} />
        </h3>
        <span
          aria-hidden="true"
          className="flex-1 border-b border-dotted border-borderc mb-1"
        />
        <span className="font-display text-lg font-bold text-primary shrink-0">
          {currencySymbol}
          <OdometerNumber value={item.price} />
        </span>
      </div>

      <span
        aria-hidden="true"
        className="block h-[2px] w-full origin-left scale-x-0 bg-primary/40 transition-transform duration-300 group-hover:scale-x-100 mt-0.5"
      />

      <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
        {item.description}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {item.tags.map((tag) => (
          <span
            key={tag}
            className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-[11px] font-semibold ${TAG_META[tag].className}`}
          >
            {TAG_META[tag].icon}
            {TAG_META[tag].label}
          </span>
        ))}
        {item.featured && (
          <span className="rounded-pill bg-accent/25 px-2.5 py-0.5 text-[11px] font-bold text-ink">
            Chef’s Pick
          </span>
        )}
      </div>
    </m.article>
  );
});

export const FullMenu = React.memo(function FullMenu() {
  const tier = useMotionTierContext();
  const { menu, currencySymbol } = RESTAURANT_CONFIG;

  const [activeCategory, setActiveCategory] = useState<string>(
    menu.categories[0]?.id ?? 'all'
  );
  const [query, setQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<DietaryTag | null>(null);
  const [hoveredItem, setHoveredItem] = useState<MenuItem | null>(null);

  const previewRef = useRef<HTMLDivElement>(null);
  const lastXRef = useRef(0);

  // Move floating preview via shared pointer store + gsap.quickTo (zero setState on pointermove)
  useEffect(() => {
    if (tier !== 'full' || !hoveredItem || !previewRef.current) return;
    const gsap = ensureGsapRegistered();
    const qX = gsap.quickTo(previewRef.current, 'x', { duration: 0.2, ease: 'power3.out' });
    const qY = gsap.quickTo(previewRef.current, 'y', { duration: 0.2, ease: 'power3.out' });
    const qRot = gsap.quickTo(previewRef.current, 'rotation', { duration: 0.25, ease: 'power3.out' });

    return subscribePointer((pt) => {
      const dx = pt.x - lastXRef.current;
      lastXRef.current = pt.x;
      qX(pt.x + 24);
      qY(pt.y - 92);
      qRot(Math.max(-8, Math.min(8, dx * 0.4)));
    });
  }, [tier, hoveredItem]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menu.items.filter((item) => {
      const catMatch = q ? true : item.categoryId === activeCategory;
      const dietMatch = dietFilter ? item.tags.includes(dietFilter) : true;
      const queryMatch = q
        ? item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        : true;
      return catMatch && dietMatch && queryMatch;
    });
  }, [menu.items, activeCategory, query, dietFilter]);

  if (!RESTAURANT_CONFIG.features.fullMenu || menu.items.length === 0) return null;

  return (
    <section id="menu" className="perf-section relative py-20 sm:py-28 bg-surface text-ink overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
            {menu.eyebrow}
          </span>
          <SplitText
            as="h2"
            text={menu.title}
            mode="words"
            blurFlip
            className="mt-2 font-display text-4xl sm:text-5xl font-bold"
          />
          <p className="mt-3 text-base text-ink-muted">{menu.subtitle}</p>
        </div>

        <div className="mt-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={menu.searchPlaceholder}
              aria-label="Search menu items"
              className="w-full rounded-pill border border-borderc bg-bg pl-10 pr-9 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(TAG_META) as DietaryTag[]).map((tag) => {
              const active = dietFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setDietFilter(active ? null : tag)}
                  className={`inline-flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? 'bg-primary text-white border-primary'
                      : 'bg-bg text-ink-muted border-borderc hover:border-primary/50'
                  }`}
                >
                  {TAG_META[tag].icon}
                  <span>{TAG_META[tag].label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!query && (
          <div
            role="tablist"
            aria-label="Menu categories"
            className="mt-8 flex flex-wrap justify-center gap-2 rounded-card border border-borderc bg-bg/75 p-2"
          >
            {menu.categories.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative rounded-button px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selected ? 'text-white' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {selected && (
                    <m.span
                      layoutId="menu-category-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-button bg-primary"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div
          className="mt-8 rounded-card border border-borderc bg-bg p-5 sm:p-8 shadow-sm"
          onMouseLeave={() => setHoveredItem(null)}
        >
          <AnimatePresence mode="wait">
            <m.div
              key={`${activeCategory}-${dietFilter ?? 'all'}-${query}`}
              initial={tier === 'reduced' ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={tier === 'reduced' ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6"
            >
              {filteredItems.length === 0 ? (
                <m.div
                  initial={tier === 'reduced' ? false : { scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="col-span-full py-12 flex flex-col items-center text-center text-ink-muted gap-3"
                >
                  <EmptyPlateDoodle className="w-20 h-20 text-primary/70" />
                  <p>{menu.emptyMessage}</p>
                </m.div>
              ) : (
                filteredItems.map((item, idx) => (
                  <MenuRowCard
                    key={item.id}
                    item={item}
                    idx={idx}
                    currencySymbol={currencySymbol}
                    animateEntrance={tier !== 'reduced' && idx < 12}
                    onHover={(it) => tier === 'full' && setHoveredItem(it)}
                  />
                ))
              )}
            </m.div>
          </AnimatePresence>
        </div>
      </div>

      {tier === 'full' && hoveredItem && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[52] w-48 overflow-hidden rounded-card border-2 border-surface bg-surface shadow-editorial"
        >
          <div className="relative h-32 w-full">
            <SafeImage
              src={hoveredItem.image}
              alt={hoveredItem.name}
              fill
              sizes="192px"
              className="object-cover"
            />
          </div>
          <p className="px-3 py-1.5 text-xs font-semibold text-ink truncate">
            {hoveredItem.name}
          </p>
        </div>
      )}
    </section>
  );
});
