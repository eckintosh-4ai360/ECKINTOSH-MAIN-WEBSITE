import React from 'react';
import { Code2, type LucideIcon } from 'lucide-react';
import type { Product, SiteContent } from '../data/contentData';
import { HIDDEN_SYSTEM_IDS, SYSTEM_CATEGORIES, systemCategoryFor } from '../data/systemCategories';
import { SYSTEM_MEDIA, type SystemMedia } from '../data/siteMedia';
import { getIcon } from '../lib/icons';
import { Photo, pillClass } from './ui';
import { Reveal } from './Reveal';

interface SystemsIndexProps {
  content: SiteContent['products'];
  onSelectProduct: (product: Product) => void;
  onOpenPlanner: (topic?: string) => void;
}

const categoryRank = (product: Product) => {
  const index = SYSTEM_CATEGORIES.findIndex((category) =>
    (category.productIds as readonly string[]).includes(product.id)
  );
  return index === -1 ? SYSTEM_CATEGORIES.length : index;
};

/** A simple, image-led catalogue that puts each system and its context first. */
export const SystemsIndex: React.FC<SystemsIndexProps> = ({ content, onSelectProduct, onOpenPlanner }) => {
  const catalogue = content.items
    .filter((item) => !HIDDEN_SYSTEM_IDS.has(item.id))
    .sort((a, b) => categoryRank(a) - categoryRank(b));

  return (
    <section id="solutions" aria-labelledby="solutions-heading" className="bg-white py-20 text-neutral-950 md:py-28">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Reveal className="mb-12 md:mb-16">
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-blue-600">{content.eyebrow}</p>
          <div className="mt-6 flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <h2
              id="solutions-heading"
              className="max-w-4xl text-[42px] font-semibold leading-[1.06] tracking-[-0.03em] sm:text-[56px] md:text-[68px]"
            >
              {content.title}
            </h2>
            <button type="button" onClick={() => onOpenPlanner(content.ctaTopic)} className={`${pillClass('secondary', 'md')} shrink-0`}>
              {content.ctaLabel}
            </button>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 md:gap-5">
          {catalogue.map((product, index) => (
            <SystemCard key={product.id} product={product} delay={index * 70} onSelectProduct={onSelectProduct} />
          ))}
        </div>
      </div>
    </section>
  );
};

interface SystemCardProps {
  product: Product;
  delay: number;
  onSelectProduct: (product: Product) => void;
}

const SystemCard: React.FC<SystemCardProps> = ({ product, delay, onSelectProduct }) => {
  const media = SYSTEM_MEDIA[product.id];
  const Icon = getIcon(product.iconName, Code2);
  const headingId = `system-${product.id}`;

  const open = () => onSelectProduct(product);
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open();
    }
  };

  return (
    <Reveal delay={delay}>
      <article
        aria-labelledby={headingId}
        role="button"
        tabIndex={0}
        onClick={open}
        onKeyDown={onKeyDown}
        className="group relative min-h-[320px] cursor-pointer overflow-hidden rounded-[24px] bg-neutral-950 outline-none transition-transform duration-500 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-4 sm:aspect-[1.45/1] lg:aspect-[1.75/1]"
      >
        <SystemVisual media={media} icon={Icon} />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#06101f] via-[#06101f]/35 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6 md:p-7">
          <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.13em] text-sky-200 backdrop-blur-sm">
            {systemCategoryFor(product)}
          </p>
          <h3 id={headingId} className="mt-3 text-[27px] font-semibold leading-[1.06] tracking-[-0.025em] sm:text-[31px]">
            {product.shortName}
          </h3>
          <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-white/75 sm:text-[15px]">{product.tagline}</p>
        </div>
      </article>
    </Reveal>
  );
};

const SystemVisual: React.FC<{ media: SystemMedia | undefined; icon: LucideIcon }> = ({
  media,
  icon: Icon,
}) => {
  const imageClass = 'h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]';

  if (media?.photo) {
    return <Photo photo={media.photo} sizes="(min-width: 1280px) 616px, (min-width: 640px) 50vw, 100vw" className={imageClass} />;
  }

  if (media?.screenshot) {
    return <img src={media.screenshot.src} alt="" loading="lazy" decoding="async" className={imageClass} />;
  }

  return (
    <div className="grid h-full place-items-center bg-gradient-to-br from-blue-600 to-violet-700 text-white">
      <Icon className="h-16 w-16" />
    </div>
  );
};
