import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd, {
  articleSchema,
  breadcrumbSchema,
  faqSchema,
  graph,
} from "@/components/JsonLd";
import { formatDate, getAllPosts, getPost, type PostTopic } from "@/lib/blog";
import { DEFAULT_OG_IMAGE } from "@/lib/site";

type Props = { params: { slug: string } };

const numbersCta = {
  heading: "Want a second set of eyes on your numbers?",
  body: "I'll tell you what your house could sell for and what it does for you as a rental, so you can compare the two.",
};

const ctas: Record<PostTopic, { heading: string; body: string }> = {
  "Moving to or from Atlanta": {
    heading: "Moving to or from Atlanta?",
    body: "Tell me your dates and where you're headed. I'll help you plan the sale, the purchase, or both.",
  },
  "Sell or keep": numbersCta,
  "Being a landlord": numbersCta,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props) {
  const post = getPost(params.slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.date,
      modifiedTime: post.updated,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default function BlogPostPage({ params }: Props) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const cta = ctas[post.topic];
  const related = getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.topic === post.topic) - Number(a.topic === post.topic))
    .slice(0, 3);

  return (
    <>
      <JsonLd
        data={graph(
          articleSchema(post),
          ...(post.faqs.length ? [faqSchema(post.slug, post.faqs)] : []),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        )}
      />
      <article className="px-6 lg:px-[60px] pt-32 pb-16 lg:pt-[170px] lg:pb-24 bg-white">
        <div className="mx-auto max-w-[720px]">
          <Link href="/blog" className="btn-text">
            All posts
          </Link>
          <h1
            className="tracking-[-0.025em] leading-[1.08] mt-8 mb-5"
            style={{ fontSize: "clamp(34px, 4vw, 52px)" }}
          >
            {post.title}
          </h1>
          <p className="text-sm mb-10">
            By{" "}
            <Link href="/about" className="text-charcoal underline">
              Caitlyn Verdugo
            </Link>
            , Realtor®, Keller Williams Realty Metro Atlanta · Updated{" "}
            <time dateTime={post.updated}>{formatDate(post.updated)}</time>
          </p>

          <div className="bg-cream border-l-2 border-gold p-7 mb-10">
            <p className="text-[17px] leading-[1.8] text-charcoal">
              <strong className="font-medium">Short answer: </strong>
              {post.answer}
            </p>
          </div>

          <div
            className="article"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          {post.faqs.length > 0 && (
            <div className="article">
              <h2>Common questions</h2>
              {post.faqs.map((f) => (
                <div key={f.q}>
                  <h3>{f.q}</h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </div>
          )}

          <div className="bg-charcoal p-8 lg:p-10 my-12">
            <h2 className="!text-white text-[28px] mb-3">
              {cta.heading}
            </h2>
            <p className="text-cream text-[15px] mb-7">
              {cta.body}
            </p>
            <a href="/book" className="btn-gold">
              Book a Call
            </a>
            <p className="text-cream text-[13px] mt-6">
              Caitlyn Verdugo, <a href="tel:+16788844494">678-884-4494</a> ·
              Keller Williams Realty Metro Atlanta,{" "}
              <a href="tel:+14045645560">404-564-5560</a>
            </p>
          </div>

          <div className="article article-notes">
            <h2>Sources</h2>
            <ul>
              {post.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url}>{s.name}</a>
                </li>
              ))}
            </ul>
            <p>
              This is general information, not legal or tax advice. Rules and
              fees change. Check with a Georgia attorney or your CPA before you
              act.
            </p>
          </div>
        </div>
      </article>

      <section className="px-6 lg:px-[60px] py-14 bg-cream">
        <div className="mx-auto max-w-[720px] article">
          <h2 className="!mt-0">Keep reading</h2>
          <ul>
            {related.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
