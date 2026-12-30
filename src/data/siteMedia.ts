/**
 * Photography and product captures used by the public site.
 *
 * Photos live in `public/images/` as `<name>-800.webp` and `<name>-1600.webp`
 * and are served untouched, so they cost the single-file bundle nothing.
 * They are Unsplash photos (free for commercial use; credits in README.md).
 */

export interface SitePhoto {
  /** Served path without the size suffix, e.g. "/images/classroom". */
  base: string;
  alt: string;
  /** CSS object-position for the crop, e.g. "50% 30%". */
  position?: string;
  /** WebP is the default; use JPEG when that is the supplied source format. */
  format?: 'webp' | 'jpg';
}

const photo = (name: string, alt: string, position?: string, format?: SitePhoto['format']): SitePhoto => ({
  base: `/images/${name}`,
  alt,
  position,
  format,
});

export const PHOTOS = {
  engineers: photo('engineers', 'Two software engineers reviewing code together on a laptop', '62% 50%'),
  phoneUser: photo('phone-user', 'A smiling woman holding up her phone displaying an online store page', '62% 28%'),
  shopper: photo('shopper', 'A customer paying for an online order on his phone with a bank card', '50% 35%'),
  Mumford: photo('Mumford', 'The Mumford skyline on a clear day', '50% 60%'),
  business: photo('business', 'A business manager working from her laptop and notes in an office', '55% 40%'),
  mobileApp: photo('mobile-app', 'A hand holding a phone running a finance dashboard app', '45% 50%'),
  webDesign: photo('web-design', 'A design workstation showing website layouts on two screens', '40% 55%'),
  ecommerce: photo('ecommerce', 'A customer shopping online with an ecommerce checkout on a laptop', '50% 50%', 'jpg'),
  coding: photo('coding', 'A developer writing code at a desktop monitor', '45% 55%'),
  pharmacy: photo('pharmacy', 'A pharmacist showing a customer a medicine box at the counter', '55% 40%'),
  classroom: photo('classroom', 'Students sitting at classroom desks working together on laptops', '72% 60%'),
  shopOwner: photo('shop-owner', 'A shop owner smiling as she rings up a sale on a countertop POS tablet', '68% 45%'),
  learner: photo('learner', 'A student with headphones taking an online course on her laptop at a study desk', '62% 32%'),
} as const;

/** A real product capture shown inside browser chrome. */
export interface Screenshot {
  src: string;
  alt: string;
  /** Address shown in the browser chrome. */
  url: string;
}

export const SCREENSHOTS = {
  storeAdmin: {
    src: '/systems/ecommerce/dashboard.png',
    alt: 'Eckintosh store administration dashboard with revenue, orders and inventory mix',
    url: 'admin.eckintosh.com',
  },
  storefront: {
    src: '/systems/ecommerce/storefront.png',
    alt: 'An Eckintosh online storefront listing featured products',
    url: 'shop.eckintosh.com',
  },
  posDashboard: {
    src: '/systems/pos/dashboard.webp',
    alt: 'MultiPOS dashboard showing revenue, sales, stock alerts and customers',
    url: 'pos.eckintosh.com',
  },
  commandCenter: {
    src: 'https://res.cloudinary.com/fdwfdt1e/image/upload/w_1600,dpr_auto,f_auto,q_auto/v1790001469/eckintosh/systems/eckindev/command-center.png',
    alt: 'EckinDev command center ranking tasks by focus and delivery risk',
    url: 'dev.eckintosh.com',
  },
} satisfies Record<string, Screenshot>;

export interface SystemMedia {
  photo?: SitePhoto;
  screenshot?: Screenshot;
  /** Dark tiles alternate with light ones, as on a product-launch page. */
  tone: 'light' | 'dark';
}

/** Keyed by product id. Systems without an entry fall back to their icon. */
export const SYSTEM_MEDIA: Record<string, SystemMedia> = {
  'school-management': { photo: PHOTOS.classroom, tone: 'light' },
  'inventory-pos': { photo: PHOTOS.shopOwner, screenshot: SCREENSHOTS.posDashboard, tone: 'dark' },
  'pharmacy-management': { photo: PHOTOS.pharmacy, tone: 'light' },
  'ecommerce-platform': { photo: PHOTOS.shopper, screenshot: SCREENSHOTS.storefront, tone: 'light' },
  'learning-platform': { photo: PHOTOS.learner, tone: 'light' },
  'ai-assistant': { screenshot: SCREENSHOTS.commandCenter, tone: 'dark' },
};

/** Keyed by service id. */
export const SERVICE_PHOTOS: Record<string, SitePhoto> = {
  'seo': PHOTOS.webDesign,
  // Kept for customized legacy service content that has not been migrated.
  'software-engineering': PHOTOS.coding,
  'mobile-apps': PHOTOS.mobileApp,
  'business-systems': PHOTOS.business,
  'web-experiences': PHOTOS.ecommerce,
};
