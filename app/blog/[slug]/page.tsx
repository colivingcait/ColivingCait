import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd, { BUSINESS_ID, PERSON_ID, breadcrumbSchema, graph } from "@/components/JsonLd";
import Markdown, { headings } from "@/components/blog/Markdown";
import ReferralCta from "@/components/blog/ReferralCta";
import { getPost, posts } from "@/lib/blog";
import { DEFAULT_OG_IMAGE, SITE, absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPost(params.slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: url },
    authors: [{ name: SITE.personName, url: absoluteUrl("/about") }],
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
      authors: [SITE.personName],
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const url = absoluteUrl(`/blog/${post.slug}`);
  const toc = headings(post.body);
  const related = post.related
    .map((slug) => getPost(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      <JsonLd
        data={graph(
          {
            "@type": "BlogPosting",
            "@id": `${url}#article`,
            headline: post.title,
            description: post.description,
            url,
            mainEntityOfPage: url,
            datePublished: post.published,
            dateModified: post.updated ?? post.published,
            author: { "@id": PERSON_ID },
            publisher: { "@id": BUSINESS_ID },
            image: absoluteUrl(DEFAULT_OG_IMAGE.url),
            keywords: post.keywords.join(", "),
            articleSection: post.category,
            inLanguage: "en-US",
            isPartOf: { "@id": `${absoluteUrl("/blog")}#blog` },
          },
          {
            "@type": "FAQPage",
            "@id": `${url}#faq`,
            mainEntity: post.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        )}
      />

      <article className="px-8 lg:px-[60px] pt-32 pb-20 lg:pt-[160px] lg:pb-[100px] bg-white">
        <div className="mx-auto max-w-[760px]">
          <nav aria-label="Breadcrumb" className="text-[12px] text-warmgray-light mb-8">
            <Link href="/blog" className="hover:text-gold">
              Blog
            </Link>{" "}
            / <span>{post.category}</span>
          </nav>

          <h1
            className="font-heading font-normal tracking-[-0.025em] text-charcoal mb-6 leading-[1.08]"
            style={{ fontSize: "clamp(34px, 4vw, 52px)" }}
          >
            {post.title}
          </h1>
          <p className="text-[13px] text-warmgray mb-10">
            By{" "}
            <Link href="/about" className="text-charcoal hover:text-gold">
              {SITE.personName}
            </Link>
            , Atlanta coliving investor and Realtor · {formatDate(post.updated ?? post.published)} ·{" "}
            {post.readMinutes} min read
          </p>

          <section className="bg-cream border border-brand p-7 lg:p-8 mb-10" aria-label="Key takeaways">
            <h2 className="text-[10px] tracking-eyebrow uppercase text-gold mb-4">Key takeaways</h2>
            <ul className="list-none">
              {post.takeaways.map((t) => (
                <li key={t} className="text-[15px] leading-[1.75] text-charcoal py-1.5 flex items-start gap-3">
                  <span className="text-gold text-[7px] mt-[10px] shrink-0">✦</span>
                  {t}
                </li>
              ))}
            </ul>
          </section>

          {toc.length > 2 && (
            <nav aria-label="On this page" className="mb-4 border-l border-soft pl-6">
              <p className="text-[10px] tracking-eyebrow uppercase text-warmgray-light mb-3">On this page</p>
              <ul className="list-none space-y-1.5">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="text-[14px] text-warmgray hover:text-gold">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <Markdown body={post.body} source={post.slug} />

          {post.faqs.length > 0 && (
            <section className="mt-16" aria-labelledby="faq">
              <h2
                id="faq"
                className="font-heading font-normal tracking-[-0.02em] text-charcoal mb-6"
                style={{ fontSize: "clamp(26px, 2.6vw, 34px)" }}
              >
                Frequently asked questions
              </h2>
              <div className="border-t border-soft">
                {post.faqs.map((f) => (
                  <div key={f.q} className="py-6 border-b border-soft">
                    <h3 className="font-heading font-medium text-[21px] text-charcoal mb-2">{f.q}</h3>
                    <p className="text-[15.5px] leading-[1.85] text-warmgray">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <ReferralCta source={`${post.slug}-end`} dark />

          <section className="flex gap-5 items-start p-7 border border-soft">
            <div>
              <p className="text-[10px] tracking-eyebrow uppercase text-gold mb-2">About the author</p>
              <p className="text-[15px] leading-[1.8] text-warmgray">
                I&apos;m{" "}
                <Link href="/about" className="text-charcoal font-medium hover:text-gold">
                  {SITE.personName}
                </Link>
                , an Atlanta real estate investor, Keller Williams Realtor and coliving host with houses on
                PadSplit. I host the free House Hacking Atlanta meetup and teach the{" "}
                <Link href="/courses/coliving-101" className="text-gold-dark underline underline-offset-4">
                  Coliving 101
                </Link>{" "}
                course.
              </p>
            </div>
          </section>

          <p className="mt-8 text-[12px] leading-[1.7] text-warmgray-light">
            PadSplit&apos;s fees, programs and requirements change over time. Confirm current terms on
            padsplit.com. This article is general information, not legal, tax or financial advice.
          </p>

          {related.length > 0 && (
            <section className="mt-16">
              <h2 className="text-[10px] tracking-eyebrow uppercase text-gold mb-5">Keep reading</h2>
              <div className="grid gap-5 md:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/blog/${r.slug}`}
                    className="p-6 border border-soft transition-all duration-500 hover:border-brand hover:-translate-y-1"
                  >
                    <h3 className="font-heading font-medium text-[18px] leading-[1.25] text-charcoal">{r.title}</h3>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
