import { mediaCreativeWorks } from "@/lib/media";
import {
  BUNDLE_PRICE_USD,
  EVENTBRITE_ORGANIZER_URL,
  HOUSE_HACKING_ORG_ID,
  HOUSE_HACKING_URL,
  LINKEDIN_URL,
  SITE,
  SITE_URL,
  absoluteUrl,
} from "@/lib/site";
import {
  ZILLOW_PROFILE_URL,
  ZILLOW_RATING,
  ZILLOW_REVIEW_COUNT,
  zillowTestimonials,
} from "@/lib/testimonials";

/**
 * Renders a JSON-LD block. Schema graphs are static, author-controlled data,
 * so dangerouslySetInnerHTML is the standard (and only) way to emit them —
 * but `<` is still escaped so a stray sequence can't close the script tag.
 */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

// Stable @ids so every page's nodes reference one canonical entity rather
// than declaring a duplicate person/business per page.
export const PERSON_ID = `${SITE_URL}/#caitlyn`;
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

// Reviews are CreativeWork, so they can hang off the Person via subjectOf.
// AggregateRating stays on the RealEstateAgent, which is the type that accepts it.
const zillowReviewSchema = zillowTestimonials.map((t, i) => ({
  "@type": "Review",
  "@id": `${SITE_URL}/#zillow-review-${i + 1}`,
  author: { "@type": "Person", name: t.author },
  datePublished: t.published,
  reviewBody: t.quote,
  reviewRating: {
    "@type": "Rating",
    ratingValue: t.rating,
    bestRating: "5",
    worstRating: "1",
  },
  itemReviewed: { "@id": BUSINESS_ID },
}));

/** Meetup organization. Same @id the house-hacking site should publish. */
export const houseHackingOrgSchema = {
  "@type": "Organization",
  "@id": HOUSE_HACKING_ORG_ID,
  name: "House Hacking Atlanta",
  url: HOUSE_HACKING_URL,
  description:
    "Free monthly house hacking meetup and guide library for metro Atlanta, founded and hosted by Caitlyn Verdugo.",
  founder: { "@id": PERSON_ID },
  sameAs: [EVENTBRITE_ORGANIZER_URL],
};

export const personSchema = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE.personName,
  url: SITE_URL,
  image: absoluteUrl("/images/caitlyn-yellow-blazer.jpg"),
  jobTitle: "Realtor, Real Estate Investor & Coach",
  worksFor: { "@id": BUSINESS_ID },
  email: `mailto:${SITE.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: SITE.city,
    addressRegion: SITE.region,
    addressCountry: SITE.country,
  },
  knowsAbout: [
    "Coliving",
    "House hacking",
    "Real estate investing",
    "Rental property management",
    "Home buying",
    "Home selling",
  ],
  // Sister properties are the same operator — declaring them here is the
  // honest way to relate the domains without reciprocal link-building.
  // LinkedIn and the Eventbrite organizer page name Caitlyn directly.
  sameAs: [
    ...SITE.sameAs,
    ...SITE.sisterSites,
    LINKEDIN_URL,
    EVENTBRITE_ORGANIZER_URL,
    ZILLOW_PROFILE_URL,
  ],
  subjectOf: [...zillowReviewSchema, ...mediaCreativeWorks()],
};

export const businessSchema = {
  "@type": "RealEstateAgent",
  "@id": BUSINESS_ID,
  name: SITE.name,
  url: SITE_URL,
  image: absoluteUrl("/images/caitlyn-yellow-blazer.jpg"),
  logo: absoluteUrl("/images/colivingcait-logo.png"),
  email: `mailto:${SITE.email}`,
  founder: { "@id": PERSON_ID },
  employee: { "@id": PERSON_ID },
  parentOrganization: { "@type": "Organization", name: SITE.brokerage },
  subOrganization: { "@id": HOUSE_HACKING_ORG_ID },
  address: {
    "@type": "PostalAddress",
    addressLocality: SITE.city,
    addressRegion: SITE.region,
    addressCountry: SITE.country,
  },
  areaServed: SITE.areaServed.map((name) => ({ "@type": "City", name })),
  knowsAbout: [
    "Coliving investment properties",
    "House hacking",
    "Investment property sales",
    "First-time home buyers",
  ],
  sameAs: [...SITE.sameAs, ...SITE.sisterSites, ZILLOW_PROFILE_URL],
  // reviewCount is the full Zillow total, matching "5.0 from 18 Zillow reviews".
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: ZILLOW_RATING,
    reviewCount: ZILLOW_REVIEW_COUNT,
    bestRating: "5",
    worstRating: "1",
  },
  review: zillowReviewSchema.map((review) => ({ "@id": review["@id"] })),
};

export const websiteSchema = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: SITE.name,
  publisher: { "@id": BUSINESS_ID },
};

/** Wraps nodes in a single @graph so entities cross-reference by @id. */
export function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

/** Course node for a paid mini course sales page. */
export function courseSchema(course: {
  slug: string;
  title: string;
  description: string;
  price: number;
  lessons: Array<{ duration: string }>;
}) {
  // Lesson durations are authored as "12 min"; sum them into an ISO 8601
  // duration rather than guessing a workload.
  const minutes = course.lessons.reduce((total, lesson) => {
    const parsed = parseInt(lesson.duration, 10);
    return total + (Number.isNaN(parsed) ? 0 : parsed);
  }, 0);

  return {
    "@type": "Course",
    "@id": `${absoluteUrl(`/courses/${course.slug}`)}#course`,
    name: course.title,
    description: course.description,
    url: absoluteUrl(`/courses/${course.slug}`),
    provider: { "@id": BUSINESS_ID },
    author: { "@id": PERSON_ID },
    inLanguage: "en-US",
    isAccessibleForFree: false,
    offers: [
      {
        "@type": "Offer",
        name: course.title,
        price: course.price,
        priceCurrency: "USD",
        category: "Paid",
        availability: "https://schema.org/InStock",
        url: absoluteUrl(`/courses/${course.slug}`),
      },
      {
        "@type": "Offer",
        name: "All three mini courses",
        description:
          "Coliving 101, House Hacking 101, and Real Estate Investing 101.",
        price: BUNDLE_PRICE_USD,
        priceCurrency: "USD",
        category: "Paid",
        availability: "https://schema.org/InStock",
        url: absoluteUrl("/courses#bundle"),
      },
    ],
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      ...(minutes > 0 ? { courseWorkload: `PT${minutes}M` } : {}),
    },
  };
}

/** Breadcrumb trail. Pass items in order, root first. */
export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Blog post. Author and publisher point at the site-wide entities. */
export function articleSchema(post: {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated: string;
}) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated,
    author: { "@id": PERSON_ID },
    publisher: { "@id": BUSINESS_ID },
    isPartOf: { "@id": WEBSITE_ID },
    mainEntityOfPage: url,
    image: absoluteUrl("/images/caitlyn-yellow-blazer.jpg"),
    inLanguage: "en-US",
  };
}

/** Questions must match the ones shown on the page. */
export function faqSchema(slug: string, faqs: Array<{ q: string; a: string }>) {
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(`/blog/${slug}`)}#faq`,
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
