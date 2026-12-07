'use client';

import React from 'react';
import { CalendarCheck, MapPin, MessageCircle, Phone } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

export function FloatingActions() {
  const { scrollToTarget } = useSmoothScroll();
  const whatsappClean = RESTAURANT_CONFIG.contact.whatsapp.replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    `Hello ${RESTAURANT_CONFIG.name}, I would like to inquire about a table.`
  )}`;

  return (
    <>
      {/* Desktop floating WhatsApp pulse button */}
      {RESTAURANT_CONFIG.features.floatingWhatsapp && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="hidden md:flex fixed bottom-7 left-6 z-[45] items-center gap-2.5 rounded-pill bg-secondary text-white px-4 py-3 shadow-editorial hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
          </span>
          <MessageCircle className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-wider">WhatsApp</span>
        </a>
      )}

      {/* Mobile sticky bottom action bar */}
      {RESTAURANT_CONFIG.features.mobileBottomBar && (
        <nav
          aria-label="Quick mobile actions"
          className="md:hidden fixed bottom-0 inset-x-0 z-[45] grid grid-cols-3 border-t border-borderc bg-surface/95 backdrop-blur-md text-ink shadow-editorial"
        >
          <a
            href={`tel:${RESTAURANT_CONFIG.contact.phone}`}
            className="flex flex-col items-center justify-center py-2.5 text-[11px] font-medium gap-1 hover:text-primary"
          >
            <Phone className="h-4 w-4" />
            <span>Call</span>
          </a>
          <a
            href={RESTAURANT_CONFIG.location.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center py-2.5 text-[11px] font-medium gap-1 border-x border-borderc hover:text-primary"
          >
            <MapPin className="h-4 w-4" />
            <span>Directions</span>
          </a>
          <button
            type="button"
            onClick={() => scrollToTarget('#reserve')}
            className="flex flex-col items-center justify-center py-2.5 text-[11px] font-semibold gap-1 bg-primary text-white"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Reserve</span>
          </button>
        </nav>
      )}
    </>
  );
}
