import React, { useState } from 'react';
import { ArrowDown, ArrowRight, Pause, Play } from 'lucide-react';
import type { SiteContent } from '../data/contentData';
import { useInView } from '../hooks';
import './Hero.css';

interface HeroProps {
  content: SiteContent['hero'];
  onOpenPlanner: (topic?: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ content, onOpenPlanner }) => {
  const [paused, setPaused] = useState(false);
  const { ref, inView } = useInView<HTMLElement>({ once: false, threshold: 0, rootMargin: '0px' });

  return (
    <section
      ref={ref}
      id="hero"
      aria-labelledby="hero-heading"
      data-paused={paused || !inView}
      className="hero relative isolate overflow-hidden px-5 text-center"
    >
      <div className="mx-auto max-w-[1120px] [overflow-wrap:anywhere]">
        <p className="flex items-center justify-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-blue-700 sm:text-[13px]">
          <svg
            aria-hidden="true"
            className="h-5 w-7 shrink-0 max-[360px]:hidden"
            viewBox="0 0 28 20"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2.5"
          >
            <path d="M2 9v3 M6.8 5v10 M11.6 2v16 M16.4 6v8 M21.2 4v12 M26 8v4" />
          </svg>
          {content.eyebrow}
        </p>

        <h1
          id="hero-heading"
          className="hero-heading mt-5 text-balance font-bold leading-[1.1] tracking-[-0.042em] text-[#0c142b] sm:mt-6"
        >
          {content.title} <span className="hero-highlight">{content.highlight}</span>
        </h1>

        <p className="mx-auto mt-5 max-w-[610px] text-balance text-[15px] leading-relaxed text-slate-600 sm:text-[17px]">
          {content.description}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
          <button
            type="button"
            onClick={() => onOpenPlanner(content.primaryCtaTopic)}
            className="hero-action hero-primary group"
          >
            {content.primaryCtaLabel}
            <ArrowRight aria-hidden="true" className="size-[1.15em] shrink-0 transition-transform group-hover:translate-x-1" />
          </button>
          <a href="#solutions" className="hero-action hero-secondary group">
            {content.secondaryCtaLabel}
            <ArrowDown aria-hidden="true" className="size-[1.15em] shrink-0 transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
      </div>
      <span className="hero-glint" aria-hidden="true" data-paused={paused || !inView} />
      <button
        type="button"
        className="hero-motion-control"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? 'Play background animation' : 'Pause background animation'}
        title={paused ? 'Play background animation' : 'Pause background animation'}
      >
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
    </section>
  );
};
