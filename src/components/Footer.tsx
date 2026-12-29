import React from 'react';
import { ChevronRight, Globe } from 'lucide-react';
import type { NavLink, SiteContent } from '../data/contentData';
import { contactLinkFor } from '../lib/contact';

interface FooterProps {
  brand: SiteContent['brand'];
  content: SiteContent['footer'];
  contactCards: SiteContent['cta']['contactCards'];
  onOpenPlanner: (topic?: string) => void;
}

/** Official profiles. Keep in sync with the `sameAs` list in index.html. */
const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/eckintosh-technology/' },
  { label: 'Instagram', href: 'https://www.instagram.com/eckintosh_/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@eckintosh' },
  { label: 'X', href: 'https://x.com/eckintosh_tech' },
];

/** Hash routes that render a separate page need a reload to switch views. */
const openRoute = (event: React.MouseEvent, route: string) => {
  event.preventDefault();
  window.location.hash = route;
  window.location.reload();
};

export const Footer: React.FC<FooterProps> = ({ brand, content, contactCards, onOpenPlanner }) => {
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ block: 'start' });
  };

  return (
    <footer className="bg-white text-sm leading-relaxed text-[var(--muted)]">
      <div className="studio-wrap">
        <div className="flex flex-col gap-4 border-b border-black/10 py-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl">{content.description}</p>
          <button
            type="button"
            onClick={() => onOpenPlanner(content.directConnectTopic)}
            className="inline-flex shrink-0 items-center self-start font-medium text-blue-600 hover:underline md:self-auto"
          >
            Tell us what you need built <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 md:grid-cols-4">
          <FooterLinkColumn title="Company" links={content.companyLinks} onNavClick={handleNavClick} />
          <FooterLinkColumn title="Solutions" links={content.solutionLinks} onNavClick={handleNavClick} />
          <FooterLinkColumn title="Systems" links={content.productLinks} onNavClick={handleNavClick} />
          <nav aria-labelledby="footer-connect-heading">
            <h3 id="footer-connect-heading" className="font-semibold text-neutral-800">
              Connect
            </h3>
            <ul className="mt-3 space-y-2.5">
              {contactCards.map((card) => {
                const link = contactLinkFor(card.label);
                return (
                  link && (
                    <li key={card.label}>
                      <a href={link.href} className="hover:text-neutral-900 hover:underline">
                        {link.text}
                      </a>
                    </li>
                  )
                );
              })}
              <li>
                <a href={content.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-neutral-900 hover:underline">
                  {content.whatsappLabel}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPlanner(content.directConnectTopic)}
                  className="hover:text-neutral-900 hover:underline"
                >
                  {content.directConnectLabel}
                </button>
              </li>
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-neutral-900 hover:underline">
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="flex items-start gap-2">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                {content.statusLine}
              </li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-black/10 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-2.5">
              <img src="/logo-nav.png" alt="Eckintosh" className="h-8 w-auto object-contain" />
              <span className="text-xs font-medium text-slate-600">
                {brand.tagline}
              </span>
            </span>
            <span>{content.copyright}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <a href="#/privacy" onClick={(e) => openRoute(e, '/privacy')} className="hover:text-neutral-900 hover:underline">
              Privacy Policy
            </a>
            <a href="#/terms" onClick={(e) => openRoute(e, '/terms')} className="hover:text-neutral-900 hover:underline">
              Terms of Service
            </a>
            <a href="#/admin" onClick={(e) => openRoute(e, '/admin')} className="hover:text-neutral-900 hover:underline">
              Admin
            </a>
            <span className="flex items-center gap-1 text-neutral-700">
              <Globe className="h-3.5 w-3.5" /> {content.locationLabel}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

const FooterLinkColumn: React.FC<{
  title: string;
  links: NavLink[];
  onNavClick: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}> = ({ title, links, onNavClick }) => {
  const headingId = `footer-${title.toLowerCase()}-heading`;
  return (
    <nav aria-labelledby={headingId}>
      <h3 id={headingId} className="font-semibold text-neutral-800">
        {title}
      </h3>
      <ul className="mt-3 space-y-2.5">
        {links.map((link) => (
          <li key={`${title}-${link.label}`}>
            <a href={link.href} onClick={(e) => onNavClick(e, link.href)} className="hover:text-neutral-900 hover:underline">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
