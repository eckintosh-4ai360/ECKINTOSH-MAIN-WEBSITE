import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Product, SiteContent } from '../data/contentData';
import { HIDDEN_SYSTEM_IDS, SYSTEM_CATEGORIES, systemCategoryFor } from '../data/systemCategories';
import { SYSTEM_MEDIA } from '../data/siteMedia';
import { getIcon } from '../lib/icons';
import { Photo } from './ui';

const ACADEAL_URL = 'https://acadeal.eckintosh.com/';

interface SystemsIndexProps {
  content: SiteContent['products'];
  onSelectProduct: (product: Product) => void;
  onOpenPlanner: (topic?: string) => void;
}

function categoryRank(product: Product) {
  const index = SYSTEM_CATEGORIES.findIndex((category) =>
    (category.productIds as readonly string[]).includes(product.id)
  );
  return index === -1 ? SYSTEM_CATEGORIES.length : index;
}

export function SystemsIndex({ content, onSelectProduct, onOpenPlanner }: SystemsIndexProps) {
  const catalogue = content.items
    .filter((item) => !HIDDEN_SYSTEM_IDS.has(item.id))
    .sort((a, b) => categoryRank(a) - categoryRank(b));

  return (
    <section id="solutions" aria-labelledby="solutions-heading" className="studio-section catalogue-section">
      <div className="studio-wrap">
        <header className="catalogue-heading">
          <div className="studio-heading">
            <p className="studio-label">{content.eyebrow}</p>
            <h2 id="solutions-heading">{content.title}</h2>
            <p>{content.description}</p>
          </div>
          <button type="button" className="studio-link" onClick={() => onOpenPlanner(content.ctaTopic)}>
            {content.ctaLabel} <ArrowRight aria-hidden="true" />
          </button>
        </header>
        <ul className="catalogue-grid">
          {catalogue.map((product) => {
            const media = SYSTEM_MEDIA[product.id];
            const Icon = getIcon(product.iconName);
            return (
              <li key={product.id}>
                <article className="catalogue-item">
                  <button
                    type="button"
                    className="catalogue-card-trigger"
                    onClick={() => onSelectProduct(product)}
                    aria-label={`Explore ${product.shortName}`}
                  />
                  <span className="catalogue-image">
                    {media?.screenshot ? (
                      <img src={media.screenshot.src} alt={media.screenshot.alt} loading="lazy" decoding="async" />
                    ) : media?.photo ? (
                      <Photo photo={media.photo} sizes="(min-width: 1000px) 33vw, (min-width: 640px) 50vw, 100vw" />
                    ) : <Icon aria-hidden="true" />}
                  </span>
                  <span className="catalogue-category">{systemCategoryFor(product)}</span>
                  <div className="catalogue-title-row">
                    <span className="catalogue-title">
                      <strong>{product.shortName}</strong>
                      <ArrowUpRight aria-hidden="true" />
                    </span>
                    {product.id === 'school-management' && (
                      <a
                        className="catalogue-live-link"
                        href={ACADEAL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Explore Acadeal school management software, opens in a new tab"
                      >
                        Explore Acadeal <ArrowUpRight aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <span id={`summary-${product.id}`} className="catalogue-summary">{product.tagline}</span>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
