import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Product, SiteContent } from '../data/contentData';
import { PHOTOS } from '../data/siteMedia';
import { Photo } from './ui';

interface HeroProps {
  content: SiteContent['hero'];
  featuredSystem?: Product;
  onSelectProduct: (product: Product) => void;
  onOpenPlanner: (topic?: string) => void;
}

export function Hero({ content, featuredSystem, onSelectProduct, onOpenPlanner }: HeroProps) {
  return (
    <section id="hero" aria-labelledby="hero-heading" className="studio-hero">
      <div className="studio-wrap hero-layout">
        <div className="hero-copy">
          <p className="studio-label">{content.eyebrow}</p>
          <h1 id="hero-heading">
            {content.title}{' '}
            <span>{content.highlight}</span>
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

        <figure className="hero-feature">
          <div className="hero-photo">
            <Photo
              photo={featuredSystem ? PHOTOS.shopOwner : PHOTOS.engineers}
              sizes="(min-width: 1344px) 648px, (min-width: 900px) 50vw, 100vw"
              priority
            />
          </div>
          {featuredSystem && (
            <figcaption>
              <button type="button" onClick={() => onSelectProduct(featuredSystem)} aria-label={`View ${featuredSystem.shortName} system`}>
                <span>
                  <span className="feature-label">Featured system</span>
                  <strong>{featuredSystem.shortName}</strong>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </button>
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}
