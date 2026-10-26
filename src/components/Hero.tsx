import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { SiteContent } from '../data/contentData';
import { pillClass } from './ui';

interface HeroProps {
  content: SiteContent['hero'];
  onOpenPlanner: (topic?: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ content, onOpenPlanner }) => {
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="flex min-h-[620px] items-center bg-white px-6 py-28 md:min-h-[720px] md:py-36"
    >
      <div className="mx-auto max-w-[980px] text-center">
        <p className="animate-fade-up text-[15px] font-semibold md:text-[17px]">
          <span className="text-brand-gradient">{content.eyebrow}</span>
        </p>

        <h1
          id="hero-heading"
          className="animate-fade-up mt-4 text-[44px] font-bold leading-[1.04] tracking-[-0.025em] text-neutral-950 [animation-delay:80ms] sm:text-[60px] md:text-[80px]"
        >
          {content.title} <span className="text-brand-gradient">{content.highlight}</span>
        </h1>

        <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-neutral-600 [animation-delay:160ms] md:text-[21px]">
          {content.description}
        </p>

        <div className="animate-fade-up mt-9 flex flex-col items-center justify-center gap-4 [animation-delay:240ms] sm:flex-row sm:gap-6">
          <button type="button" onClick={() => onOpenPlanner(content.primaryCtaTopic)} className={pillClass('primary', 'lg')}>
            {content.primaryCtaLabel}
          </button>
          <a
            href="#solutions"
            className="group inline-flex items-center gap-1 text-[17px] font-medium text-blue-600 hover:underline"
          >
            {content.secondaryCtaLabel}
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
};
