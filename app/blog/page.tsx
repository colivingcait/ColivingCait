import Link from "next/link";
import JsonLd, { BUSINESS_ID, PERSON_ID, breadcrumbSchema, graph } from "@/components/JsonLd";
import ReferralCta from "@/components/blog/ReferralCta";
import { posts } from "@/lib/blog";
import { DEFAULT_OG_IMAGE, absoluteUrl } from "@/lib/site";

const description =
  "Guides for becoming a PadSplit host and running a coliving house: fees, income, setup, operations and strategy, from an Atlanta investor who hosts on PadSplit.";

export const metadata = {
  title: "PadSplit & Coliving Host Blog",
  description,
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "PadSplit & Coliving Host Blog",
    description,
    url: "/blog",
    images: [DEFAULT_OG_IMAGE],
  },
};

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function BlogIndexPage() {
  return (
    <>
      <JsonLd
        data={graph(
          {
            "@type": "Blog",
            "@id": `${absoluteUrl("/blog")}#blog`,
            url: absoluteUrl("/blog"),
            name: "Coliving Cait: PadSplit & Coliving Host Blog",
            description,
            author: { "@id": PERSON_ID },
            publisher: { "@id": BUSINESS_ID },
            blogPost: posts.map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: absoluteUrl(`/blog/${p.slug}`),
              datePublished: p.published,
            })),
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ]),
        )}
      />

      <section className="px-8 lg:px-[60px] pt-32 pb-14 lg:pt-[170px] lg:pb-[70px] bg-white">
        <div className="mx-auto max-w-[900px] text-center">
          <span className="eyebrow eyebrow-center">The Host Blog</span>
          <h1
            className="font-heading font-normal tracking-[-0.025em] text-charcoal mb-6 leading-[1.06]"
            style={{ fontSize: "clamp(38px, 4.4vw, 58px)" }}
          >
            Becoming a PadSplit host,{" "}
            <em className="italic text-gold font-light">explained by one.</em>
          </h1>
          <p className="text-[17px] leading-[1.85] text-warmgray max-w-[640px] mx-auto">
            Straight answers on PadSplit fees, income, setup and day-to-day coliving operations, from my
            own houses in metro Atlanta.
          </p>
        </div>
      </section>

      <section className="px-8 lg:px-[60px] pb-20 lg:pb-[110px] bg-white">
        <div className="mx-auto max-w-[1200px] grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="group flex flex-col p-8 border border-soft bg-white transition-all duration-500 hover:border-brand hover:-translate-y-1 hover:shadow-card"
            >
              <span className="text-[10px] tracking-eyebrow uppercase text-gold mb-4">
                {p.category} · {p.readMinutes} min read
              </span>
              <h2 className="font-heading font-medium text-[23px] leading-[1.2] text-charcoal mb-3 group-hover:text-gold-dark transition-colors">
                {p.title}
              </h2>
              <p className="text-sm leading-[1.75] text-warmgray mb-6 flex-1">{p.description}</p>
              <span className="text-[12px] text-warmgray-light">{formatDate(p.published)}</span>
            </Link>
          ))}
        </div>
        <div className="mx-auto max-w-[900px]">
          <ReferralCta source="blog-index" />
        </div>
      </section>
    </>
  );
}
