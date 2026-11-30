import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CoolerModel } from '../data/models';

const shortDescriptions: Record<string, string> = {
  'mini-360': 'Compact single-door refrigeration',
  'plus-440': 'Single-door refrigerated vending',
  'pro-542': 'Spacious refrigerated display',
  'freezer-550': 'Freezer for frozen selections',
  'max-620': 'High-capacity refrigerated vending',
  'max-620s': 'Refrigerated vending with a display',
  'ultra-1200': 'Double-door refrigerated vending',
};

type EquipmentCarouselProps = {
  models: readonly CoolerModel[];
  variant: 'feature' | 'lineup';
  label: string;
};

/**
 * An informational, swipeable display of equipment Pocket Shop owns and operates.
 * Native scrolling and snap points keep it usable on touchscreens and with a
 * keyboard; the buttons scroll by one item, not one entire viewport.
 */
export default function EquipmentCarousel({ models, variant, label }: EquipmentCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(models.length <= 1);

  const updatePosition = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.firstElementChild as HTMLElement | null;
    const second = first?.nextElementSibling as HTMLElement | null;
    const step = first && second
      ? second.offsetLeft - first.offsetLeft
      : (first?.getBoundingClientRect().width ?? track.clientWidth);
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    setAtStart(track.scrollLeft <= 2);
    setAtEnd(maxScroll - track.scrollLeft <= 2);
    setActiveIndex(Math.min(models.length - 1, Math.max(0, Math.round(track.scrollLeft / Math.max(step, 1)))));
  }, [models.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    updatePosition();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updatePosition);
    observer?.observe(track);
    window.addEventListener('resize', updatePosition);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updatePosition);
    };
  }, [updatePosition]);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const first = track.firstElementChild as HTMLElement | null;
    const second = first?.nextElementSibling as HTMLElement | null;
    const step = first && second
      ? second.offsetLeft - first.offsetLeft
      : (first?.getBoundingClientRect().width ?? track.clientWidth);
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const destination = Math.max(0, Math.min(maxScroll, track.scrollLeft + direction * step));
    const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: destination, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  return (
    <div className={`equipment-carousel equipment-carousel--${variant}`} role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        id={trackId}
        ref={trackRef}
        className="equipment-carousel-track"
        tabIndex={0}
        onScroll={updatePosition}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(event.key === 'ArrowRight' ? 1 : -1);
          }
        }}
      >
        {models.map((model, index) => (
          <article key={model.slug} className="equipment-carousel-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${models.length}: ${model.name}`}>
            <div className="equipment-carousel-image">
              <img
                src={model.image}
                data-fallback={model.fallbackImage}
                alt={`${model.name}, ${model.category === 'freezer' ? 'freezer' : 'refrigerated smart vending machine'}`}
                width={900}
                height={1100}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="equipment-carousel-caption">
              <span>{shortDescriptions[model.slug] ?? model.summary}</span>
              <strong>{model.name}</strong>
            </div>
          </article>
        ))}
      </div>
      <div className="equipment-carousel-controls">
        <button className="equipment-carousel-arrow" type="button" aria-controls={trackId} aria-label={`Previous ${label.toLowerCase()}`} disabled={atStart} onClick={() => move(-1)}>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <span className="equipment-carousel-status" aria-live="polite" aria-atomic="true">{String(activeIndex + 1).padStart(2, '0')} / {String(models.length).padStart(2, '0')}</span>
        <button className="equipment-carousel-arrow" type="button" aria-controls={trackId} aria-label={`Next ${label.toLowerCase()}`} disabled={atEnd} onClick={() => move(1)}>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
