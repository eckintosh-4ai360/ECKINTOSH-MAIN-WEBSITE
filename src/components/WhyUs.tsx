import { MapPin } from 'lucide-react';
import type { SiteContent } from '../data/contentData';
import { PHOTOS } from '../data/siteMedia';
import { Photo } from './ui';

interface WhyUsProps {
  content: SiteContent['whyUs'];
  location: string;
}

export function WhyUs({ content, location }: WhyUsProps) {
  return (
    <section id="why-us" aria-labelledby="why-us-heading" className="studio-section">
      <div className="studio-wrap about-layout">
        <div>
          <header className="studio-heading">
            <p className="studio-label">{content.eyebrow}</p>
            <h2 id="why-us-heading">{content.title}</h2>
            <p>{content.description}</p>
          </header>
          <figure className="studio-location">
            <Photo photo={PHOTOS.Mumford} sizes="(min-width: 900px) 40vw, 100vw" />
            <figcaption><MapPin aria-hidden="true" /> {location}</figcaption>
          </figure>
        </div>
        <div className="about-details">
          <p className="studio-label">{content.commitmentLabel}</p>
          <dl>
            {content.items.map((pillar) => (
              <div key={pillar.title}>
                <dt>{pillar.title}</dt>
                <dd>{pillar.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
