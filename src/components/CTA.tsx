import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { SiteContent } from '../data/contentData';
import { contactLinkFor } from '../lib/contact';
import { getIcon } from '../lib/icons';

interface CTAProps {
  content: SiteContent['cta'];
  onOpenPlanner: (topic?: string) => void;
}

// Older saved site content can contain the placeholder WhatsApp number.
const WHATSAPP_CHAT_URL = 'https://wa.me/233531152121';

export function CTA({ content, onOpenPlanner }: CTAProps) {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="studio-section contact-section">
      <div className="studio-wrap">
        <div className="contact-layout">
          <header className="studio-heading">
            <p className="studio-label">{content.eyebrow}</p>
            <h2 id="contact-heading">{content.title} <span>{content.highlight}</span></h2>
          </header>
          <div className="contact-copy">
            <p>{content.description}</p>
            <div className="studio-actions">
              <button type="button" className="studio-button" onClick={() => onOpenPlanner(content.primaryTopic)}>
                {content.primaryLabel} <ArrowRight aria-hidden="true" />
              </button>
              <a href={WHATSAPP_CHAT_URL} target="_blank" rel="noopener noreferrer" className="studio-link">
                {content.whatsappLabel} <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <ul className="contact-details">
          {content.contactCards.map((card) => {
            const Icon = getIcon(card.iconName);
            const link = contactLinkFor(card.label);
            return (
              <li key={card.label}>
                <Icon aria-hidden="true" />
                {link ? <a href={link.href} className="hover:text-white hover:underline">{card.label}</a> : card.label}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
