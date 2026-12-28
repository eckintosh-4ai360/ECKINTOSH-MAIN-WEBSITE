import { ArrowRight, ChevronDown } from 'lucide-react';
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
          {content.items.map((service) => {
            const photo = SERVICE_PHOTOS[service.id];
            return (
              <li key={service.id}>
                <details name="services">
                  <summary>
                    {photo && <span className="service-photo"><Photo photo={photo} sizes="96px" /></span>}
                    <span className="service-copy">
                      <strong>{service.title}</strong>
                      <span>{service.shortDesc}</span>
                    </span>
                    <ChevronDown aria-hidden="true" />
                  </summary>
                  <div className="service-detail">
                    <p>{service.fullDesc}</p>
                    <dl>
                      {service.features?.length > 0 && (
                        <div>
                          <dt>What’s included</dt>
                          <dd>
                            <ul className="detail-list">
                              {service.features.map((feature) => <li key={feature}>{feature}</li>)}
                            </ul>
                          </dd>
                        </div>
                      )}
                      {service.deliverables?.length > 0 && (
                        <div>
                          <dt>What you get</dt>
                          <dd>{service.deliverables.join(' · ')}</dd>
                        </div>
                      )}
                      {service.idealFor && (
                        <div>
                          <dt>Who it’s for</dt>
                          <dd>{service.idealFor}</dd>
                        </div>
                      )}
                    </dl>
                    <button
                      type="button"
                      className="studio-link"
                      onClick={() => onOpenPlanner(`Service inquiry: ${service.title}`)}
                    >
                      Discuss this service <ArrowRight aria-hidden="true" />
                    </button>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
