import { ArrowUpRight } from 'lucide-react';
import type { SiteContent } from '../data/contentData';
import { SERVICE_PHOTOS } from '../data/siteMedia';
import { Photo } from './ui';

interface WhatWeDoProps {
  content: SiteContent['services'];
  onOpenPlanner: (topic?: string) => void;
}

export function WhatWeDo({ content, onOpenPlanner }: WhatWeDoProps) {
  return (
    <section id="services" aria-labelledby="services-heading" className="studio-section">
      <div className="studio-wrap services-layout">
        <header className="studio-heading">
          <p className="studio-label">{content.eyebrow}</p>
          <h2 id="services-heading">{content.title}</h2>
          <p>{content.description}</p>
        </header>
        <ul className="service-list">
          {content.items.slice(0, 5).map((service) => {
            const photo = SERVICE_PHOTOS[service.id];
            return (
              <li key={service.id}>
                <button type="button" onClick={() => onOpenPlanner(`Service inquiry: ${service.title}`)} aria-label={`Discuss ${service.title}`} aria-describedby={`service-summary-${service.id}`}>
                  {photo && <span className="service-photo"><Photo photo={photo} sizes="96px" /></span>}
                  <span className="service-copy">
                    <strong>{service.title}</strong>
                    <span id={`service-summary-${service.id}`}>{service.shortDesc}</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
