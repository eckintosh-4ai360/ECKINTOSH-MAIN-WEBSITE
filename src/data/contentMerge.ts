import { CONTENT_VERSION, DEFAULT_SITE_CONTENT, type SiteContent } from './contentData';

type Plain = Record<string, unknown>;

function isPlainObject(value: unknown): value is Plain {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const LEGACY_DEFAULT_SERVICES = [
  {
    id: 'software-engineering',
    title: 'Software Engineering',
    shortDesc: "Custom platforms built around your organization's workflows.",
    fullDesc:
      'We engineer resilient, custom web applications and core management backbones designed specifically to fit your operational logic—eliminating manual bottlenecks and software mismatch.',
    iconName: 'Code2',
    features: [
      'Custom Workflow Automation',
      'Role-Based Access Control',
      'Secure RESTful & GraphQL APIs',
      'Database Optimization & Architecture',
    ],
    deliverables: ['Cloud Web Application', 'Admin Dashboard', 'REST API Documentation', 'Source Code Ownership'],
    idealFor: 'Mid-to-large businesses needing tailormade internal systems.',
  },
  {
    id: 'mobile-apps',
    title: 'Mobile Applications',
    shortDesc: 'Modern Android and iOS experiences designed around your customers.',
    fullDesc:
      'We craft fast, intuitive mobile apps using Flutter and native frameworks that deliver seamless user journeys, offline synchronization, and instant local mobile money integrations.',
    iconName: 'Smartphone',
    features: [
      'Cross-Platform iOS & Android',
      'Integrated Mobile Money (MTN, Telecel, AT)',
      'Push Notifications & Offline Support',
      'Biometric Authentication',
    ],
    deliverables: ['App Store & Play Store Submissions', 'Mobile App Source Code', 'Analytics Integration'],
    idealFor: 'Consumer brands, logistics networks, and service platforms.',
  },
  {
    id: 'business-systems',
    title: 'Business Management Systems',
    shortDesc: 'Digitize operations, automate workflows and centralize your data.',
    fullDesc:
      'Transition your business away from error-prone spreadsheets into a unified management hub that handles inventory, billing, staff activity, and operational reporting in real time.',
    iconName: 'LayoutDashboard',
    features: [
      'Automated Invoicing & Billing',
      'Real-Time Operational Analytics',
      'Staff & Resource Scheduling',
      'Centralized Audit Logs',
    ],
    deliverables: ['ERP/CRM System', 'Custom Reporting Engine', 'Staff Training Sessions'],
    idealFor: 'Schools, healthcare clinics, utility providers, and corporate offices.',
  },
  {
    id: 'web-experiences',
    title: 'Websites & Digital Experiences',
    shortDesc: 'Fast, responsive web experiences optimized for high conversion and modern brand positioning.',
    fullDesc:
      'We build ultra-fast, visually striking web experiences that position your organization as an industry leader while driving measurable conversions.',
    iconName: 'Globe',
    features: [
      'Next-Gen Front-End Architecture',
      'Search Engine Optimization (SEO)',
      'Interactive Product Demos',
      'CMS Integration',
    ],
    deliverables: ['Production Web Platform', 'Content Management System', 'SEO Strategy Setup'],
    idealFor: 'Corporate entities, institutions, and high-growth technology startups.',
  },
] as const;

function isEqual(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((item, index) => isEqual(item, right[index]));
  }
  if (isPlainObject(left) && isPlainObject(right)) {
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);
    return (
      leftKeys.length === rightKeys.length &&
      leftKeys.every((key) => Object.prototype.hasOwnProperty.call(right, key) && isEqual(left[key], right[key]))
    );
  }
  return false;
}

/** Refresh only the exact old default list; edited service content is retained. */
function hasLegacyDefaultServices(stored: Plain): boolean {
  const services = stored.services;
  return isPlainObject(services) && isEqual(services.items, LEGACY_DEFAULT_SERVICES);
}

/** Carry the immediately preceding default SEO label forward without touching edited lists. */
function hasPreviousSeoServiceLabel(stored: Plain): boolean {
  const services = stored.services;
  if (!isPlainObject(services)) return false;

  const previousDefaultServices = DEFAULT_SITE_CONTENT.services.items.map((service) =>
    service.id === 'seo' ? { ...service, title: 'SEO' } : service
  );
  return isEqual(services.items, previousDefaultServices);
}

/**
 * Deep merge of stored content over the shipped defaults.
 *
 * Objects merge key by key so newly shipped fields appear even for sites that
 * already have a saved record. Arrays are all-or-nothing: when the saved record
 * was written against the current CONTENT_VERSION the editor's arrays win,
 * otherwise the defaults win so newly shipped list items (products, sections)
 * are not hidden by a stale save.
 */
function merge(base: unknown, override: unknown, keepStoredArrays: boolean): unknown {
  if (override === undefined || override === null) return base;

  if (Array.isArray(base)) {
    if (!Array.isArray(override)) return base;
    return keepStoredArrays ? override : base;
  }

  if (isPlainObject(base)) {
    if (!isPlainObject(override)) return base;
    const result: Plain = { ...base };
    for (const key of new Set([...Object.keys(base), ...Object.keys(override)])) {
      result[key] = key in base ? merge(base[key], override[key], keepStoredArrays) : override[key];
    }
    return result;
  }

  return override;
}

// Upgrade shipped detail text field by field so catalogue edits survive.
const previousDetails: Record<string, Record<string, unknown>> = {
  'web-experiences': {
    fullDesc: "We create fast, polished websites and ecommerce experiences that make it easy for customers to discover your brand, browse your products, and buy with confidence.",
    features: ["Conversion-Focused Website Design","Ecommerce Storefronts & Checkout","CMS & Product Management","Performance & Accessibility"],
    deliverables: ["Marketing Website","Ecommerce Storefront","Content Management System","Product Catalogue & Checkout"],
    idealFor: "Businesses and brands that need a high-performing website or online store.",
  },
  'mobile-apps': {
    fullDesc: "We craft fast, intuitive mobile apps using Flutter and native frameworks that deliver seamless user journeys, offline synchronization, and instant local mobile money integrations.",
    features: ["Cross-Platform iOS & Android","Integrated Mobile Money (MTN, Telecel, AT)","Push Notifications & Offline Support","Biometric Authentication"],
    deliverables: ["App Store & Play Store Submissions","Mobile App Source Code","Analytics Integration"],
  },
  'seo': {
    fullDesc: "We are a search engine optimization company specialising in relevant on-page and off-page SEO to help you achieve the desired rankings in search results.",
    title: "SEO&Growth",
    features: ["Technical & On-Page SEO","Keyword Research & Content Strategy","Off-Page SEO & Link Building","Ranking Performance Reporting"],
    deliverables: ["SEO Audit & Ranking Roadmap","On-Page Optimisation","Off-Page SEO Campaign","Monthly Ranking Reports"],
    idealFor: "Businesses looking to improve their organic visibility and reach qualified search traffic.",
  },
  'business-systems': {
    fullDesc: "Transition your business away from error-prone spreadsheets into a unified management hub that handles inventory, billing, staff activity, and operational reporting in real time.",
    features: ["Automated Invoicing & Billing","Real-Time Operational Analytics","Staff & Resource Scheduling","Centralized Audit Logs"],
    deliverables: ["ERP/CRM System","Custom Reporting Engine","Staff Training Sessions"],
  },
  'school-management': {
    description: "Built ground-up for basic and secondary schools in Ghana and across Africa. It removes administrative drag by connecting school leadership, teachers, accountants, students and parents through one secure, audited system that works on any device.",
    keyFeatures: ["Automated fee tracking with Mobile Money and card settlement","GES-compliant terminal reports and cumulative assessment engine","Parent SMS broadcast and secure parent portal","Staff attendance, appraisal and payroll integration"],
  },
  'ai-assistant': {
    description: "EckinDev pulls a delivery team's whole operation into one workspace \u2014 projects, sprints, tasks, notes, whiteboards, standups and the GitHub repository itself. On top of it sits an assistant that scores every open item for urgency and risk, builds the day's plan, and prepares actions for approval instead of waiting to be asked.",
    keyFeatures: ["AI focus ranking that scores every task for urgency and delay risk","Code Ops: browse repositories, edit files and open pull requests in-workspace","Sprints, tasks, standups, notes and whiteboards in one place","Workspace analytics on completion, status mix and overdue pressure"],
  },
  'pharmacy-management': {
    description: "Purpose-built for community pharmacies and hospital dispensaries. It handles prescription capture, batch-level stock control with expiry alerting, insurance and NHIS claim lines, and produces the records regulators ask for without a paper trail hunt.",
    keyFeatures: ["Fast dispensing counter with drug interaction warnings","Batch and expiry tracking with automatic reorder points","Prescription records linked to prescriber and patient history","NHIS / insurance claim lines and controlled-substance register"],
  },
  'inventory-pos': {
    description: "A fast touch-first POS backed by a serious inventory engine. It works during internet outages, syncs the moment connection returns, and gives owners live visibility of sales, margins, shrinkage and staff performance across every branch.",
    keyFeatures: ["Offline-first touch POS with barcode scanning and split payments","Multi-branch stock transfers with live variance tracking","Profit-per-product, per-branch and per-cashier reporting","Automatic low-stock alerts and supplier purchase orders"],
  },
  'ecommerce-platform': {
    description: "Single-merchant storefronts or full multi-vendor marketplaces, engineered around how African customers really buy: Mobile Money first, delivery fees by zone, WhatsApp order support, and payouts that merchants can reconcile to the cedi.",
    keyFeatures: ["One-tap MoMo, card and pay-on-delivery checkout","Multi-vendor storefronts with automated split payouts","Zone-based delivery pricing and live rider dispatch","Abandoned cart recovery over SMS and WhatsApp"],
  },
  'learning-platform': {
    description: "A full learning management platform for schools, training institutes and corporate academies. Instructors publish structured courses with video, notes and quizzes; learners study on low-bandwidth connections; administrators see exactly who is progressing and who has stalled.",
    keyFeatures: ["Structured courses with video, notes, downloads and quizzes","Auto-marked assessments with question banks and timed exams","Low-bandwidth mode and downloadable offline lessons","Verifiable certificates and cohort progress analytics"],
  },
};

function refreshDetails<T extends { id: string }>(items: T[], defaults: T[]) {
  for (const item of items) {
    const previous = previousDetails[item.id];
    const original = defaults.find((entry) => entry.id === item.id);
    if (!previous || !original) continue;

    for (const key of Object.keys(previous) as (keyof T & string)[]) {
      if (isEqual(item[key], previous[key])) item[key] = original[key];
    }
  }
}

/** Adopt revised wording only while a field still contains its shipped default. */
function refreshText<T extends object>(section: T, defaults: T, previous: Partial<T>) {
  for (const key of Object.keys(previous) as (keyof T)[]) {
    if (section[key] === previous[key]) section[key] = defaults[key];
  }
}

/** The studio was briefly listed as Mumford. Saved records still carry it. */
function refreshLocation(content: SiteContent) {
  refreshText(content.trustBar, DEFAULT_SITE_CONTENT.trustBar, {
    footnote: "Headquartered in Mumford, Ghana - Engineering systems for West Africa and global scale",
  });
  refreshText(content.footer, DEFAULT_SITE_CONTENT.footer, {
    locationLabel: "Mumford, Ghana",
  });
  content.trustBar.stats = content.trustBar.stats.map((stat) =>
    stat.sub === "Mumford" ? { ...stat, sub: "Accra" } : stat
  );
}

function refreshLandingCopy(content: SiteContent) {
  if (
    (content.hero.title === "Eckintosh builds technology that makes" && content.hero.highlight === "complexity simple.") ||
    (content.hero.title === "From the till" && content.hero.highlight === "to the classroom")
  ) {
    content.hero.title = DEFAULT_SITE_CONTENT.hero.title;
    content.hero.highlight = DEFAULT_SITE_CONTENT.hero.highlight;
  }
  refreshText(content.hero, DEFAULT_SITE_CONTENT.hero, {
    eyebrow: "Custom Software & Digital Systems",
    description: "Eckintosh builds custom software, mobile apps and business systems for teams in Ghana and beyond.",
    primaryCtaLabel: "Start a Project",
    secondaryCtaLabel: "Explore Systems",
  });
  refreshText(content.hero, DEFAULT_SITE_CONTENT.hero, {
    eyebrow: "Intelligent Digital Engineering",
  });
  refreshText(content.services, DEFAULT_SITE_CONTENT.services, {
    eyebrow: "What We Do",
    title: "From idea to intelligent digital product.",
    description: "We build reliable software systems that eliminate operational friction.",
  });
  refreshText(content.products, DEFAULT_SITE_CONTENT.products, {
    eyebrow: "Systems Catalogue",
    title: "Systems built around your work.",
    description: "Explore the systems we build, from everyday management to commerce, learning, and sales.",
    ctaLabel: "Build a Custom System",
  });
  refreshText(content.whyUs, DEFAULT_SITE_CONTENT.whyUs, {
    eyebrow: "Why Choose Eckintosh",
    title: "Technology built around your business.",
    description: "We bring technical clarity, accountability, and reliable systems to every partnership.",
    commitmentLabel: "Standard Engineering Commitment",
  });
  refreshText(content.testimonials, DEFAULT_SITE_CONTENT.testimonials, {
    eyebrow: "Real Feedback",
    title: "Trusted by organizations building what's next.",
    description: "Hear directly from school leaders, operations managers, and business executives who run their core systems on Eckintosh software.",
  });
  if (content.cta.title === "Have a problem worth solving?" && content.cta.highlight === "Let's turn it into a digital product.") {
    content.cta.title = DEFAULT_SITE_CONTENT.cta.title;
    content.cta.highlight = DEFAULT_SITE_CONTENT.cta.highlight;
  }
  refreshText(content.cta, DEFAULT_SITE_CONTENT.cta, {
    eyebrow: "Transform Operational Bottlenecks Into High-Performing Systems",
    description: "Tell us what you're trying to build. We'll help you figure out the next step, from technical architecture to rapid deployment.",
    primaryLabel: "Start a Conversation",
    whatsappLabel: "Chat via WhatsApp · 053 115 2121",
  });
  refreshText(content.footer, DEFAULT_SITE_CONTENT.footer, {
    description: "Designing and engineering intelligent software, digital platforms, and business systems for forward-thinking institutions and enterprises across West Africa and globally.",
  });
}

export function mergeSiteContent(stored: unknown): SiteContent {
  if (!isPlainObject(stored)) return DEFAULT_SITE_CONTENT;
  const refreshDefaultServices = hasLegacyDefaultServices(stored) || hasPreviousSeoServiceLabel(stored);
  const keepStoredArrays = stored.contentVersion === CONTENT_VERSION;
  const merged = merge(DEFAULT_SITE_CONTENT, stored, keepStoredArrays) as SiteContent;
  refreshLandingCopy(merged);
  refreshLocation(merged);
  if (refreshDefaultServices) {
    merged.services.items = DEFAULT_SITE_CONTENT.services.items;
  }
  refreshDetails(merged.services.items, DEFAULT_SITE_CONTENT.services.items);
  refreshDetails(merged.products.items, DEFAULT_SITE_CONTENT.products.items);
  if (merged.hero.description === 'We design and build intelligent software, digital platforms and management systems that help organizations operate smarter, serve customers better and grow with confidence.') {
    merged.hero.description = DEFAULT_SITE_CONTENT.hero.description;
  }
  if (merged.hero.secondaryCtaLabel === 'Explore Our Work') {
    merged.hero.secondaryCtaLabel = DEFAULT_SITE_CONTENT.hero.secondaryCtaLabel;
  }
  if (merged.products.eyebrow === 'Systems We Have Built') {
    merged.products.eyebrow = DEFAULT_SITE_CONTENT.products.eyebrow;
  }
  if (merged.products.title === 'Products built to solve real problems.') {
    merged.products.title = DEFAULT_SITE_CONTENT.products.title;
  }
  if (merged.products.description === 'We build repeatable software systems for institutions and enterprises.') {
    merged.products.description = DEFAULT_SITE_CONTENT.products.description;
  }
  return { ...merged, contentVersion: CONTENT_VERSION };
}

export function stampContentVersion(content: SiteContent): SiteContent {
  return { ...content, contentVersion: CONTENT_VERSION };
}
