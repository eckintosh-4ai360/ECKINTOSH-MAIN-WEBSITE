import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { SiteContent } from '../data/contentData';

export function Testimonials({ content }: { content: SiteContent['testimonials'] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const syncIndex = useCallback(() => {
    const track = trackRef.current;
    if (track?.clientWidth) setIndex(Math.round(track.scrollLeft / track.clientWidth));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    syncIndex();
    const observer = new ResizeObserver(syncIndex);
    observer.observe(track);
    return () => observer.disconnect();
  }, [syncIndex]);

  function changeQuote(direction: number) {
    const track = trackRef.current;
    if (!track) return;
    const current = Math.round(track.scrollLeft / track.clientWidth);
    const target = Math.min(Math.max(current + direction, 0), content.items.length - 1);
    track.scrollTo({ left: target * track.clientWidth, behavior: 'instant' });
    setIndex(target);
  }

  if (!content.items.length) return null;
  return (
    <section id="testimonials" aria-labelledby="testimonials-heading" className="studio-section quotes-section">
      <div className="studio-wrap quote-layout">
        <header className="studio-heading">
          <p className="studio-label">{content.eyebrow}</p>
          <h2 id="testimonials-heading">{content.title}</h2>
          <p>{content.description}</p>
        </header>
        <div className="quote-reader">
          <div ref={trackRef} onScroll={syncIndex} tabIndex={0} role="region" aria-label="Client testimonials" className="quote-track no-scrollbar">
            {content.items.map((testimonial) => (
              <figure key={testimonial.id} className="client-quote">
                <blockquote>“{testimonial.quote}”</blockquote>
                <figcaption>
                  <strong>{testimonial.author}</strong>
                  <span>{testimonial.role}, {testimonial.organization}</span>
                  <span>{testimonial.location}</span>
                </figcaption>
                {testimonial.highlight && <p className="quote-result">{testimonial.highlight}</p>}
              </figure>
            ))}
          </div>
          {content.items.length > 1 && (
            <div className="quote-controls">
              <span aria-live="polite" aria-atomic="true">{index + 1} / {content.items.length}</span>
              <button type="button" aria-label="Previous testimonial" disabled={index === 0} onClick={() => changeQuote(-1)}>
                <ArrowLeft aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next testimonial" disabled={index >= content.items.length - 1} onClick={() => changeQuote(1)}>
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
