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

export function mergeSiteContent(stored: unknown): SiteContent {
  if (!isPlainObject(stored)) return DEFAULT_SITE_CONTENT;
  const refreshDefaultServices = hasLegacyDefaultServices(stored) || hasPreviousSeoServiceLabel(stored);
  const keepStoredArrays = stored.contentVersion === CONTENT_VERSION;
  const merged = merge(DEFAULT_SITE_CONTENT, stored, keepStoredArrays) as SiteContent;
  if (refreshDefaultServices) {
    merged.services.items = DEFAULT_SITE_CONTENT.services.items;
  }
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
