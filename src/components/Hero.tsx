import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product, SiteContent } from '../data/contentData';
import { PHOTOS } from '../data/siteMedia';
import { Photo } from './ui';

interface HeroProps {
  content: SiteContent['hero'];
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onOpenPlanner: (topic?: string) => void;
}

/** 2.8s per slide -> full 5-slide cycle completes in 14s (< 15s). */
const SLIDE_INTERVAL_MS = 2800;

const scenes = [
  { id: 'ecommerce-platform', photo: PHOTOS.phoneUser },
  { id: 'learning-platform', photo: PHOTOS.learner },
  { id: 'inventory-pos', photo: PHOTOS.shopOwner },
  { id: 'pharmacy-management', photo: PHOTOS.pharmacy },
  { id: 'school-management', photo: PHOTOS.classroom },
];

export function Hero({ content, products, onSelectProduct, onOpenPlanner }: HeroProps) {
  const slides = scenes.flatMap(({ id, photo }) => {
    const product = products.find((item) => item.id === id);
    return product ? [{ product, photo }] : [];
  });
  const [selectedId, setSelectedId] = useState<string>();
  const [previousId, setPreviousId] = useState<string>();
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const active = Math.max(0, slides.findIndex(({ product }) => product.id === selectedId));
  const current = slides[active];
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const remainingRef = useRef(SLIDE_INTERVAL_MS);
  const startedAtRef = useRef(0);
  const isPaused = isHovered || isFocused || isPageHidden;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  function selectSlide(nextIndex: number, dir: 1 | -1) {
    if (slides.length < 2) return;
    const target = slides[(nextIndex + slides.length) % slides.length];
    if (!target || target.product.id === current?.product.id) return;
    setPreviousId(current?.product.id);
    setDirection(dir);
    remainingRef.current = SLIDE_INTERVAL_MS;
    setSelectedId(target.product.id);
  }

  function move(dir: 1 | -1) {
    selectSlide(active + dir, dir);
  }

  // Keep remaining time across hover/focus pauses so JS auto-advance matches the CSS progress bar.
  useEffect(() => {
    remainingRef.current = SLIDE_INTERVAL_MS;
  }, [active, slides.length]);

  useEffect(() => {
    if (slides.length < 2 || isPaused || prefersReducedMotion) return;
    startedAtRef.current = performance.now();
    const timer = window.setTimeout(() => {
      const next = (active + 1) % slides.length;
      setPreviousId(current?.product.id);
      setDirection(1);
      remainingRef.current = SLIDE_INTERVAL_MS;
      setSelectedId(slides[next].product.id);
    }, remainingRef.current);
    return () => {
      window.clearTimeout(timer);
      const elapsed = performance.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [active, current?.product.id, isPaused, prefersReducedMotion, slides]);

  const sceneStyle = {
    '--hero-interval': `${SLIDE_INTERVAL_MS}ms`,
    '--hero-dir': String(direction),
  } as CSSProperties;

  return (
    <section id="hero" aria-labelledby="hero-heading" className="studio-hero">
      <div
        className={isPaused ? 'hero-scene is-paused' : 'hero-scene'}
        style={sceneStyle}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setIsHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setIsHovered(false);
        }}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsFocused(false);
        }}
        onTouchStart={({ touches }) => {
          touchStart.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!touchStart.current) return;
          const dx = changedTouches[0].clientX - touchStart.current.x;
          const dy = changedTouches[0].clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
        }}
      >
        <div className="hero-visual" aria-hidden="true">
          {slides.map(({ photo, product }, index) => {
            const isActive = index === active;
            const isExiting = !isActive && product.id === previousId;
            const cls = isActive
              ? previousId
                ? 'hero-frame is-active'
                : 'hero-frame is-active is-initial'
              : isExiting
                ? 'hero-frame is-exiting'
                : 'hero-frame';
            return (
              <div key={product.id} data-system={product.id} className={cls}>
                <Photo photo={photo} sizes="(max-width: 899px) 100vw, 76vw" priority={isActive} />
              </div>
            );
          })}
          {!current && <Photo photo={PHOTOS.engineers} priority />}
        </div>

        <div className="studio-wrap hero-copy">
          {content.eyebrow && <p className="hero-location">{content.eyebrow}</p>}
          <h1 id="hero-heading">
            {content.title} <span>{content.highlight}</span>
          </h1>
          <p className="hero-description">{content.description}</p>
          <div className="studio-actions">
            <button type="button" className="studio-button" onClick={() => onOpenPlanner(content.primaryCtaTopic)}>
              {content.primaryCtaLabel} <ArrowRight aria-hidden="true" />
            </button>
            <a href="#solutions" className="studio-link">
              {content.secondaryCtaLabel} <ArrowDown aria-hidden="true" />
            </a>
          </div>
        </div>

        {current && (
          <div className="studio-wrap hero-controls" role="group" aria-label="Featured systems">
            {slides.length > 1 && (
              <div className="hero-navigation">
                <button type="button" aria-label="Previous system" onClick={() => move(-1)}>
                  <ChevronLeft aria-hidden="true" />
                </button>
                <div className="hero-steps">
                  {slides.map(({ product }, index) => (
                    <button
                      key={product.id}
                      type="button"
                      aria-label={`Show ${product.shortName}`}
                      aria-pressed={index === active}
                      onClick={() => selectSlide(index, index > active ? 1 : -1)}
                    >
                      {index === active && !prefersReducedMotion && (
                        <span key={product.id} className="hero-step-progress" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
                <button type="button" aria-label="Next system" onClick={() => move(1)}>
                  <ChevronRight aria-hidden="true" />
                </button>
              </div>
            )}
            <div className="hero-caption" aria-live="polite" aria-atomic="true">
              <button type="button" className="hero-product" onClick={() => onSelectProduct(current.product)}>
                <span key={current.product.id} className="hero-product-label">
                  Explore {current.product.shortName}
                </span>
                <ArrowUpRight aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
