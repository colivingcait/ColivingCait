import Link from "next/link";
import JsonLd, { breadcrumbSchema, graph } from "@/components/JsonLd";
import { getAllPosts, type PostTopic } from "@/lib/blog";
import { DEFAULT_OG_IMAGE } from "@/lib/site";

const title = "Atlanta Moving, Selling & Landlord Guides";
const description =
  "Plain answers about moving to or from Atlanta, selling a house or a rental in Georgia, property taxes, and what Georgia landlords need to know.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title, description, url: "/blog", images: [DEFAULT_OG_IMAGE] },
};

const topics: PostTopic[] = [
  "Moving to or from Atlanta",
  "Sell or keep",
  "Being a landlord",
];

export default function BlogIndexPage() {
  const posts = getAllPosts();
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ]),
        )}
      />
      <section className="px-8 lg:px-[60px] pt-32 pb-14 lg:pt-[180px] lg:pb-20 bg-white">
        <div className="mx-auto max-w-[1100px]">
          <span className="eyebrow">Blog</span>
          <h1
            className="tracking-[-0.025em] leading-[1.06] max-w-[760px] mb-6"
            style={{ fontSize: "clamp(38px, 4.4vw, 60px)" }}
          >
            Straight answers about <em>Atlanta real estate.</em>
          </h1>
          <p className="text-[17px] leading-[1.85] max-w-[620px]">
            Moving here, moving away, selling, or renting it out: what to weigh,
            what it costs, and what Georgia&apos;s rules say.
          </p>
        </div>
      </section>

      {topics.map((topic) => (
        <section
          key={topic}
          className="px-8 lg:px-[60px] py-14 lg:py-20 even:bg-cream"
        >
          <div className="mx-auto max-w-[1100px]">
            <h2 className="mb-8" style={{ fontSize: "clamp(28px, 3vw, 40px)" }}>
              {topic}
            </h2>
            <ul className="list-none grid gap-6 md:grid-cols-2">
              {posts
                .filter((p) => p.topic === topic)
                .map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/blog/${p.slug}`}
                      className="block h-full bg-white border border-soft p-8 transition-colors duration-300 hover:border-gold"
                    >
                      <h3 className="text-2xl font-medium leading-tight mb-3">
                        {p.title}
                      </h3>
                      <p className="text-[15px] leading-[1.8]">{p.description}</p>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
