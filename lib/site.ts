// Canonical origin for the site. Set NEXT_PUBLIC_SITE_URL in the environment
// so a domain change is a one-line config edit rather than a code sweep —
// every canonical, sitemap entry, and JSON-LD @id is derived from this.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.colivingcait.com"
).replace(/\/$/, "");

/** House Hacking Atlanta — meetup and guide site Caitlyn founded. */
export const HOUSE_HACKING_URL = "https://www.househackingatl.com";
export const HOUSE_HACKING_ORG_ID = `${HOUSE_HACKING_URL}/#org`;

/** Eventbrite organizer profile for the monthly meetup. */
export const EVENTBRITE_ORGANIZER_URL =
  "https://www.eventbrite.com/o/caitlyn-verdugo-house-hacking-atlanta-119802863511";

/** Atlanta Women Investors — monthly meetup Caitlyn co-hosts. */
export const ATLANTA_WOMEN_INVESTORS_URL =
  "https://www.atlantawomeninvestors.com";

export const LINKEDIN_URL = "https://www.linkedin.com/in/coliving-cait";

/** Absolute URL for a site-relative path. */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

// Business facts reused across metadata and structured data.
export const SITE = {
  name: "Coliving Cait",
  personName: "Caitlyn Verdugo",
  email: "colivingcait@gmail.com",
  brokerage: "Keller Williams",
  city: "Atlanta",
  region: "GA",
  regionName: "Georgia",
  country: "US",
  sameAs: ["https://instagram.com/colivingcait"],
  /** Sister sites — separate properties, same operator. */
  sisterSites: [HOUSE_HACKING_URL, ATLANTA_WOMEN_INVESTORS_URL],
  /** Metro-area service footprint, used for LocalBusiness areaServed. */
  areaServed: [
    "Atlanta, GA",
    "Decatur, GA",
    "DeKalb County, GA",
    "Stone Mountain, GA",
    "Snellville, GA",
    "Tucker, GA",
    "Brookhaven, GA",
  ],
} as const;

/** Display price for the all-three mini-course bundle, in USD. */
export const BUNDLE_PRICE_USD = 99;

/** Default share image. Child pages that set their own openGraph must
 *  repeat an image — Next drops the layout images when they do. */
export const DEFAULT_OG_IMAGE = {
  url: "/images/caitlyn-yellow-blazer.jpg",
  width: 1200,
  height: 1600,
  alt: SITE.personName,
};

/** Listings links are hidden site-wide for now. Flip to true to bring back
 *  the nav, footer, homepage and Buy & Sell links. /listings itself still
 *  resolves, so direct links and CRM cards keep working. */
export const SHOW_LISTINGS = false;

/** Calculator links are hidden site-wide for now and the pages are left out
 *  of the sitemap. Flip to true to bring them back. /calculator URLs still
 *  resolve, so links inside the course lessons keep working. */
export const SHOW_CALCULATORS = false;

/** Caitlyn's PadSplit host referral link. Every "become a PadSplit host"
 *  button on the blog points here. NEXT_PUBLIC_PADSPLIT_REFERRAL_URL
 *  overrides it if the link ever changes. */
export const PADSPLIT_REFERRAL_URL = (
  process.env.NEXT_PUBLIC_PADSPLIT_REFERRAL_URL ?? "https://www.padsplit.com/hosts?referral=CDDD2DE3&ref_source=link&ref_role=host"
).trim();
